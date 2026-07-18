import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { AppRole } from "@/lib/roles";
import { toast } from "sonner";

export interface ProfileWithRoles {
  id: string;
  email: string | null;
  nome: string | null;
  ativo: boolean;
  roles: AppRole[];
}

const MY_ROLES_QUERY_KEY = ["my-roles"] as const;
const PROFILES_WITH_ROLES_QUERY_KEY = ["profiles-with-roles"] as const;

// Papéis do usuário autenticado — usado para decidir o que a UI renderiza.
// A garantia de verdade continua sendo o RLS no banco; isto é só para UX.
export function useMyRoles() {
  const { user } = useAuth();

  const query = useQuery({
    queryKey: [...MY_ROLES_QUERY_KEY, user?.id ?? null],
    queryFn: async (): Promise<AppRole[]> => {
      if (!user) return [];
      const { data, error } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id);
      if (error) throw error;
      return (data ?? []).map((r) => r.role as AppRole);
    },
    enabled: !!user,
  });

  const roles = query.data ?? [];
  const isAdmin = roles.includes("admin");
  const hasRole = (role: AppRole) => roles.includes(role);

  return {
    roles,
    isAdmin,
    hasRole,
    loading: !user ? false : query.isLoading,
    refetch: query.refetch,
  };
}

// Diretório de usuários + papéis — usado pela tela de Permissões.
// SELECT em profiles/user_roles é liberado a qualquer autenticado (ver RLS),
// mas só admins conseguem INSERT/UPDATE/DELETE em user_roles.
export function useProfilesWithRoles() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: PROFILES_WITH_ROLES_QUERY_KEY,
    queryFn: async (): Promise<ProfileWithRoles[]> => {
      const [{ data: profilesData, error: pErr }, { data: rolesData, error: rErr }] =
        await Promise.all([
          supabase
            .from("profiles")
            .select("id, email, nome, ativo")
            .order("nome", { ascending: true }),
          supabase.from("user_roles").select("user_id, role"),
        ]);

      if (pErr || rErr) throw pErr ?? rErr;

      const rolesByUser: Record<string, AppRole[]> = {};
      for (const r of rolesData ?? []) {
        (rolesByUser[r.user_id] ??= []).push(r.role as AppRole);
      }

      return (profilesData ?? []).map((p) => ({
        id: p.id,
        email: p.email,
        nome: p.nome,
        ativo: p.ativo,
        roles: rolesByUser[p.id] ?? [],
      }));
    },
  });

  const invalidate = () => {
    queryClient.invalidateQueries({ queryKey: PROFILES_WITH_ROLES_QUERY_KEY });
    queryClient.invalidateQueries({ queryKey: MY_ROLES_QUERY_KEY });
  };

  const assignRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: AppRole }) => {
      const { error } = await supabase.from("user_roles").insert({ user_id: userId, role });
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Papel atribuído");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao atribuir papel (é preciso ser administrador)");
      console.error(err);
    },
  });

  const removeRoleMutation = useMutation({
    mutationFn: async ({ userId, role }: { userId: string; role: AppRole }) => {
      const { error } = await supabase
        .from("user_roles")
        .delete()
        .eq("user_id", userId)
        .eq("role", role);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Papel removido");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao remover papel (é preciso ser administrador)");
      console.error(err);
    },
  });

  const toggleAtivoMutation = useMutation({
    mutationFn: async ({ userId, ativo }: { userId: string; ativo: boolean }) => {
      const { error } = await supabase.from("profiles").update({ ativo }).eq("id", userId);
      if (error) throw error;
    },
    onSuccess: () => invalidate(),
    onError: (err) => {
      toast.error("Erro ao atualizar status do usuário");
      console.error(err);
    },
  });

  return {
    profiles: query.data ?? [],
    loading: query.isLoading,
    assignRole: (userId: string, role: AppRole) => assignRoleMutation.mutate({ userId, role }),
    removeRole: (userId: string, role: AppRole) => removeRoleMutation.mutate({ userId, role }),
    toggleAtivo: (userId: string, ativo: boolean) => toggleAtivoMutation.mutate({ userId, ativo }),
    refetch: query.refetch,
  };
}
