import { useState, useEffect, useCallback, useMemo } from "react";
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

// Papéis do usuário autenticado — usado para decidir o que a UI renderiza.
// A garantia de verdade continua sendo o RLS no banco; isto é só para UX.
export function useMyRoles() {
  const { user } = useAuth();
  const [roles, setRoles] = useState<AppRole[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchRoles = useCallback(async () => {
    if (!user) {
      setRoles([]);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase.from("user_roles").select("role").eq("user_id", user.id);
    if (!error) setRoles((data ?? []).map((r) => r.role as AppRole));
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const isAdmin = roles.includes("admin");
  const hasRole = useCallback((role: AppRole) => roles.includes(role), [roles]);

  return { roles, isAdmin, hasRole, loading, refetch: fetchRoles };
}

// Diretório de usuários + papéis — usado pela tela de Permissões.
// SELECT em profiles/user_roles é liberado a qualquer autenticado (ver RLS),
// mas só admins conseguem INSERT/UPDATE/DELETE em user_roles.
export function useProfilesWithRoles() {
  const [profiles, setProfiles] = useState<ProfileWithRoles[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    const [{ data: profilesData, error: pErr }, { data: rolesData, error: rErr }] =
      await Promise.all([
        supabase
          .from("profiles")
          .select("id, email, nome, ativo")
          .order("nome", { ascending: true }),
        supabase.from("user_roles").select("user_id, role"),
      ]);

    if (pErr || rErr) {
      toast.error("Erro ao carregar usuários e permissões");
      console.error(pErr ?? rErr);
      setLoading(false);
      return;
    }

    const rolesByUser: Record<string, AppRole[]> = {};
    for (const r of rolesData ?? []) {
      (rolesByUser[r.user_id] ??= []).push(r.role as AppRole);
    }

    setProfiles(
      (profilesData ?? []).map((p) => ({
        id: p.id,
        email: p.email,
        nome: p.nome,
        ativo: p.ativo,
        roles: rolesByUser[p.id] ?? [],
      })),
    );
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAll();
  }, [fetchAll]);

  const assignRole = useCallback(
    async (userId: string, role: AppRole) => {
      const { error } = await supabase.from("user_roles").insert({ user_id: userId, role });
      if (error) {
        toast.error("Erro ao atribuir papel (é preciso ser administrador)");
        console.error(error);
        return;
      }
      toast.success("Papel atribuído");
      fetchAll();
    },
    [fetchAll],
  );

  const removeRole = useCallback(
    async (userId: string, role: AppRole) => {
      const { error } = await supabase
        .from("user_roles")
        .delete()
        .eq("user_id", userId)
        .eq("role", role);
      if (error) {
        toast.error("Erro ao remover papel (é preciso ser administrador)");
        console.error(error);
        return;
      }
      toast.success("Papel removido");
      fetchAll();
    },
    [fetchAll],
  );

  const toggleAtivo = useCallback(
    async (userId: string, ativo: boolean) => {
      const { error } = await supabase.from("profiles").update({ ativo }).eq("id", userId);
      if (error) {
        toast.error("Erro ao atualizar status do usuário");
        console.error(error);
        return;
      }
      fetchAll();
    },
    [fetchAll],
  );

  return useMemo(
    () => ({ profiles, loading, assignRole, removeRole, toggleAtivo, refetch: fetchAll }),
    [profiles, loading, assignRole, removeRole, toggleAtivo, fetchAll],
  );
}
