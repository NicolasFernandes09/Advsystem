import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { Faturamento } from "@/lib/types";
import { toast } from "sonner";

const FATURAMENTOS_QUERY_KEY = ["faturamentos"] as const;

// Teto de segurança: o Dashboard e a agregação de faturamento por caso SM
// (src/routes/_authenticated/sm-clientes.tsx) somam sobre o conjunto
// completo — não é paginação real, ver REACT_QUERY_REPORT.md.
const SAFETY_LIMIT = 2000;

export function useFaturamentos() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: FATURAMENTOS_QUERY_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("faturamentos")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(SAFETY_LIMIT);
      if (error) throw error;
      return (data ?? []) as Faturamento[];
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: FATURAMENTOS_QUERY_KEY });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      if (!user) throw new Error("Sessão expirada");
      const { error } = await supabase.from("faturamentos").insert({
        ...data,
        user_id: user.id,
      } as never);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Faturamento criado");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao criar faturamento");
      console.error(err);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Faturamento> }) => {
      const { error } = await supabase
        .from("faturamentos")
        .update(data as never)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Faturamento atualizado");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao atualizar faturamento");
      console.error(err);
    },
  });

  return {
    faturamentos: query.data ?? [],
    loading: query.isLoading,
    create: (data: Record<string, unknown>) => createMutation.mutate(data),
    update: (id: string, data: Partial<Faturamento>) => updateMutation.mutate({ id, data }),
    refetch: query.refetch,
  };
}
