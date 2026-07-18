import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { Cliente, HistoricoOperacional } from "@/lib/types";
import { toast } from "sonner";

const CLIENTES_QUERY_KEY = ["clientes"] as const;

// Teto de segurança, não paginação real: Pipeline (Kanban) precisa do
// dataset completo para agrupar por estágio, e o Dashboard Executivo agrega
// métricas sobre o total — paginar de verdade aqui quebraria as duas telas.
// Ver REACT_QUERY_REPORT.md para o raciocínio completo e o que fazer quando
// o volume passar disso.
const SAFETY_LIMIT = 1000;

export function useClientes() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: CLIENTES_QUERY_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("clientes")
        .select("*")
        .order("pipeline_order", { ascending: true })
        .order("created_at", { ascending: false })
        .limit(SAFETY_LIMIT);
      if (error) throw error;
      return (data ?? []) as Cliente[];
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: CLIENTES_QUERY_KEY });

  const createMutation = useMutation({
    mutationFn: async (data: Record<string, unknown>) => {
      if (!user) throw new Error("Sessão expirada");
      const { error } = await supabase.from("clientes").insert({
        ...data,
        user_id: user.id,
        pipeline_stage: data.pipeline_stage ?? "lead_novo",
      } as never);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Cliente criado com sucesso");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao criar cliente");
      console.error(err);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Cliente> }) => {
      const { error } = await supabase
        .from("clientes")
        .update(data as never)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Cliente atualizado");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao atualizar cliente");
      console.error(err);
    },
  });

  const updateStageMutation = useMutation({
    mutationFn: async ({ id, stage }: { id: string; stage: string }) => {
      const { error } = await supabase
        .from("clientes")
        .update({ pipeline_stage: stage } as never)
        .eq("id", id);
      if (error) throw error;
      if (user) {
        await supabase.from("historico_operacional").insert({
          cliente_id: id,
          user_id: user.id,
          tipo: "mudanca_etapa",
          descricao: `Movido para ${stage}`,
        } as never);
      }
    },
    onError: (err) => {
      toast.error("Erro ao mover cliente");
      console.error(err);
    },
    onSuccess: () => invalidate(),
  });

  return {
    clientes: query.data ?? [],
    loading: query.isLoading,
    createCliente: (data: Record<string, unknown>) => createMutation.mutate(data),
    updateCliente: (id: string, data: Partial<Cliente>) => updateMutation.mutate({ id, data }),
    updateStage: (id: string, stage: string) => updateStageMutation.mutate({ id, stage }),
    refetch: query.refetch,
  };
}

// Fora do escopo da Etapa 5 (hook de detalhe de um único registro, não a
// listagem principal) — mantido no padrão useState/useEffect original.
export function useClienteDetail(clienteId: string | null) {
  const { user } = useAuth();
  const [historico, setHistorico] = useState<HistoricoOperacional[]>([]);

  const fetchDetails = useCallback(async () => {
    if (!clienteId) return;
    const { data } = await supabase
      .from("historico_operacional")
      .select("*")
      .eq("cliente_id", clienteId)
      .order("created_at", { ascending: false });
    setHistorico((data as unknown as HistoricoOperacional[]) ?? []);
  }, [clienteId]);

  useEffect(() => {
    fetchDetails();
  }, [fetchDetails]);

  const addHistorico = useCallback(
    async (tipo: string, descricao: string) => {
      if (!clienteId || !user) return;
      await supabase.from("historico_operacional").insert({
        cliente_id: clienteId,
        user_id: user.id,
        tipo,
        descricao,
      } as never);
      fetchDetails();
    },
    [clienteId, user, fetchDetails],
  );

  return { historico, addHistorico, refetch: fetchDetails };
}
