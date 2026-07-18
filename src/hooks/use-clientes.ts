import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { Cliente, HistoricoOperacional } from "@/lib/types";
import { toast } from "sonner";

export function useClientes() {
  const { user } = useAuth();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchClientes = useCallback(async () => {
    const { data, error } = await supabase
      .from("clientes")
      .select("*")
      .order("pipeline_order", { ascending: true })
      .order("created_at", { ascending: false });

    if (error) {
      toast.error("Erro ao carregar clientes");
      console.error(error);
    } else {
      setClientes((data as unknown as Cliente[]) ?? []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchClientes();
  }, [fetchClientes]);

  const createCliente = useCallback(
    async (data: Record<string, unknown>) => {
      if (!user) return;
      const { error } = await supabase.from("clientes").insert({
        ...data,
        user_id: user.id,
        pipeline_stage: data.pipeline_stage ?? "lead_novo",
      } as never);
      if (error) {
        toast.error("Erro ao criar cliente");
        console.error(error);
      } else {
        toast.success("Cliente criado com sucesso");
        fetchClientes();
      }
    },
    [user, fetchClientes],
  );

  const updateCliente = useCallback(
    async (id: string, data: Partial<Cliente>) => {
      const { error } = await supabase
        .from("clientes")
        .update(data as never)
        .eq("id", id);
      if (error) {
        toast.error("Erro ao atualizar cliente");
        console.error(error);
      } else {
        toast.success("Cliente atualizado");
        fetchClientes();
      }
    },
    [fetchClientes],
  );

  const updateStage = useCallback(
    async (id: string, stage: string) => {
      const { error } = await supabase
        .from("clientes")
        .update({ pipeline_stage: stage } as never)
        .eq("id", id);
      if (error) {
        toast.error("Erro ao mover cliente");
      } else {
        if (user) {
          await supabase.from("historico_operacional").insert({
            cliente_id: id,
            user_id: user.id,
            tipo: "mudanca_etapa",
            descricao: `Movido para ${stage}`,
          } as never);
        }
        fetchClientes();
      }
    },
    [fetchClientes, user],
  );

  return { clientes, loading, createCliente, updateCliente, updateStage, refetch: fetchClientes };
}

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
