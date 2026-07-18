import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Colaborador } from "@/lib/types";
import { toast } from "sonner";

const COLABORADORES_QUERY_KEY = ["colaboradores"] as const;

export function useColaboradores() {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: COLABORADORES_QUERY_KEY,
    queryFn: async () => {
      // Sem paginação real de propósito: colaboradores é a equipe interna do
      // escritório (dezenas de linhas, não milhares) e é consumida como
      // dropdown de seleção em Agenda/Follow-up, onde paginar quebraria a
      // UX de "escolher o responsável". O ganho real do react-query aqui é
      // o cache compartilhado entre as telas que usam este hook.
      const { data, error } = await supabase
        .from("colaboradores")
        .select("*")
        .order("nome", { ascending: true });
      if (error) throw error;
      return (data ?? []) as Colaborador[];
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: COLABORADORES_QUERY_KEY });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      const { error } = await supabase.from("colaboradores").insert(data as never);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Colaborador criado");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao criar colaborador");
      console.error(err);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Colaborador> }) => {
      const { error } = await supabase
        .from("colaboradores")
        .update(data as never)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Colaborador atualizado");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao atualizar colaborador");
      console.error(err);
    },
  });

  return {
    colaboradores: query.data ?? [],
    loading: query.isLoading,
    create: (data: Record<string, unknown>) => createMutation.mutate(data),
    update: (id: string, data: Partial<Colaborador>) => updateMutation.mutate({ id, data }),
    refetch: query.refetch,
  };
}
