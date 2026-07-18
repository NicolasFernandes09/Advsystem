import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { CasoSalarioMaternidade, HistoricoOperacional } from "@/lib/types";
import { toast } from "sonner";

export function useCasosSm() {
  const { user } = useAuth();
  const [casos, setCasos] = useState<CasoSalarioMaternidade[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchCasos = useCallback(async () => {
    const { data, error } = await supabase
      .from("casos_salario_maternidade")
      .select("*, cliente:clientes(*)")
      .order("pipeline_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Erro ao carregar casos SM");
      console.error(error);
    } else {
      setCasos((data as unknown as CasoSalarioMaternidade[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchCasos();
  }, [fetchCasos]);

  const create = useCallback(
    async (clienteId: string, data: Record<string, unknown>) => {
      if (!user) return;
      const { error } = await supabase.from("casos_salario_maternidade").insert({
        ...data,
        cliente_id: clienteId,
        user_id: user.id,
        pipeline_stage: "lead_novo",
      } as never);
      if (error) {
        toast.error("Erro ao criar caso SM");
        console.error(error);
      } else {
        toast.success("Caso SM criado");
        fetchCasos();
      }
    },
    [user, fetchCasos],
  );

  const update = useCallback(
    async (id: string, data: Partial<CasoSalarioMaternidade>) => {
      const { error } = await supabase
        .from("casos_salario_maternidade")
        .update(data as never)
        .eq("id", id);
      if (error) {
        toast.error("Erro ao atualizar caso SM");
        console.error(error);
      } else {
        toast.success("Caso SM atualizado");
        fetchCasos();
      }
    },
    [fetchCasos],
  );

  const updateStage = useCallback(
    async (id: string, stage: string, clienteId: string) => {
      const { error } = await supabase
        .from("casos_salario_maternidade")
        .update({ pipeline_stage: stage } as never)
        .eq("id", id);
      if (error) {
        toast.error("Erro ao mover caso");
      } else {
        if (user) {
          await supabase.from("historico_operacional").insert({
            cliente_id: clienteId,
            caso_sm_id: id,
            user_id: user.id,
            tipo: "mudanca_etapa",
            descricao: `Caso SM movido para ${stage}`,
          } as never);
        }
        fetchCasos();
      }
    },
    [fetchCasos, user],
  );

  return { casos, loading, create, update, updateStage, refetch: fetchCasos };
}

export function useCasoSmDetail(casoId: string | null, clienteId: string | null) {
  const { user } = useAuth();
  const [historico, setHistorico] = useState<HistoricoOperacional[]>([]);

  const fetchDetails = useCallback(async () => {
    if (!clienteId) return;
    const query = supabase
      .from("historico_operacional")
      .select("*")
      .eq("cliente_id", clienteId)
      .order("created_at", { ascending: false });

    if (casoId) {
      // Get both case-specific and general client history
    }

    const { data } = await query;
    setHistorico((data as unknown as HistoricoOperacional[]) ?? []);
  }, [clienteId, casoId]);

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
