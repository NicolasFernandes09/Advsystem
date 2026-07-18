import { useState, useEffect, useCallback } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { CasoSalarioMaternidade, HistoricoOperacional } from "@/lib/types";
import { toast } from "sonner";

const CASOS_SM_QUERY_KEY = ["casos_salario_maternidade"] as const;

// Mesmo raciocínio de use-clientes.ts: Pipeline SM e Dashboard precisam do
// conjunto completo; isto é um teto de segurança, não paginação real.
const SAFETY_LIMIT = 1000;

export function useCasosSm() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: CASOS_SM_QUERY_KEY,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("casos_salario_maternidade")
        .select("*, cliente:clientes(*)")
        .order("pipeline_order", { ascending: true })
        .order("created_at", { ascending: false })
        .limit(SAFETY_LIMIT);
      if (error) throw error;
      return (data ?? []) as CasoSalarioMaternidade[];
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: CASOS_SM_QUERY_KEY });

  const createMutation = useMutation({
    mutationFn: async ({
      clienteId,
      data,
    }: {
      clienteId: string;
      data: Record<string, unknown>;
    }) => {
      if (!user) throw new Error("Sessão expirada");
      const { error } = await supabase.from("casos_salario_maternidade").insert({
        ...data,
        cliente_id: clienteId,
        user_id: user.id,
        pipeline_stage: "lead_novo",
      } as never);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Caso SM criado");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao criar caso SM");
      console.error(err);
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<CasoSalarioMaternidade> }) => {
      const { error } = await supabase
        .from("casos_salario_maternidade")
        .update(data as never)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Caso SM atualizado");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao atualizar caso SM");
      console.error(err);
    },
  });

  const updateStageMutation = useMutation({
    mutationFn: async ({
      id,
      stage,
      clienteId,
    }: {
      id: string;
      stage: string;
      clienteId: string;
    }) => {
      const { error } = await supabase
        .from("casos_salario_maternidade")
        .update({ pipeline_stage: stage } as never)
        .eq("id", id);
      if (error) throw error;
      if (user) {
        await supabase.from("historico_operacional").insert({
          cliente_id: clienteId,
          caso_sm_id: id,
          user_id: user.id,
          tipo: "mudanca_etapa",
          descricao: `Caso SM movido para ${stage}`,
        } as never);
      }
    },
    onError: (err) => {
      toast.error("Erro ao mover caso");
      console.error(err);
    },
    onSuccess: () => invalidate(),
  });

  return {
    casos: query.data ?? [],
    loading: query.isLoading,
    create: (clienteId: string, data: Record<string, unknown>) =>
      createMutation.mutate({ clienteId, data }),
    update: (id: string, data: Partial<CasoSalarioMaternidade>) =>
      updateMutation.mutate({ id, data }),
    updateStage: (id: string, stage: string, clienteId: string) =>
      updateStageMutation.mutate({ id, stage, clienteId }),
    refetch: query.refetch,
  };
}

// Fora do escopo da Etapa 5 — hook de detalhe de um único caso, não a
// listagem principal. Mantido no padrão original.
export function useCasoSmDetail(casoId: string | null, clienteId: string | null) {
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
        caso_sm_id: casoId,
        user_id: user.id,
        tipo,
        descricao,
      } as never);
      fetchDetails();
    },
    [clienteId, casoId, user, fetchDetails],
  );

  return { historico, addHistorico, refetch: fetchDetails };
}
