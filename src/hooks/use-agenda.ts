import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type {
  AgendaEvento,
  AgendaRecorrenciaFrequencia,
  AgendaStatus,
  AgendaTipo,
} from "@/lib/types";
import { toast } from "sonner";

function proximaData(data: Date, frequencia: AgendaRecorrenciaFrequencia): Date {
  const proxima = new Date(data);
  if (frequencia === "diaria") proxima.setDate(proxima.getDate() + 1);
  else if (frequencia === "semanal") proxima.setDate(proxima.getDate() + 7);
  else proxima.setMonth(proxima.getMonth() + 1);
  return proxima;
}

interface AgendaRange {
  from: Date;
  to: Date;
}

export function useAgendaEventos({ from, to }: AgendaRange) {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const queryKey = ["agenda_eventos", from.toISOString(), to.toISOString()] as const;

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      const { data, error } = await supabase
        .from("agenda_eventos")
        .select("*")
        .gte("data_inicio", from.toISOString())
        .lte("data_inicio", to.toISOString())
        .order("data_inicio", { ascending: true });
      if (error) throw error;
      return (data ?? []) as AgendaEvento[];
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["agenda_eventos"] });

  const create = useMutation({
    mutationFn: async (payload: {
      titulo: string;
      descricao?: string | null;
      responsavel_id?: string | null;
      cliente_id?: string | null;
      caso_id?: string | null;
      data_inicio: string;
      data_fim?: string | null;
      tipo: AgendaTipo;
      lembrete_minutos_antes?: number | null;
      repetir?: { frequencia: AgendaRecorrenciaFrequencia; vezes: number } | null;
    }) => {
      const { repetir, ...base } = payload;

      if (!repetir || repetir.vezes <= 1) {
        const { error } = await supabase
          .from("agenda_eventos")
          .insert({ ...base, user_id: user?.id } as never);
        if (error) throw error;
        return;
      }

      // Recorrência é materializada em N linhas reais no INSERT (não uma
      // regra reaproveitada depois) — cada ocorrência fica independente,
      // editável/cancelável sem afetar as outras.
      const recorrenciaId = crypto.randomUUID();
      const inicio = new Date(base.data_inicio);
      const fim = base.data_fim ? new Date(base.data_fim) : null;
      const duracaoMs = fim ? fim.getTime() - inicio.getTime() : null;

      const rows: Record<string, unknown>[] = [];
      let dataAtual = inicio;
      for (let i = 0; i < repetir.vezes; i++) {
        rows.push({
          ...base,
          data_inicio: dataAtual.toISOString(),
          data_fim:
            duracaoMs !== null ? new Date(dataAtual.getTime() + duracaoMs).toISOString() : null,
          recorrencia_id: recorrenciaId,
          user_id: user?.id,
        });
        dataAtual = proximaData(dataAtual, repetir.frequencia);
      }

      const { error } = await supabase.from("agenda_eventos").insert(rows as never);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Evento criado");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao criar evento");
      console.error(err);
    },
  });

  const reschedule = useMutation({
    mutationFn: async ({
      id,
      data_inicio,
      data_fim,
    }: {
      id: string;
      data_inicio: string;
      data_fim?: string | null;
    }) => {
      const { error } = await supabase
        .from("agenda_eventos")
        .update({ data_inicio, data_fim } as never)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => invalidate(),
    onError: (err) => {
      toast.error("Erro ao reagendar");
      console.error(err);
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: AgendaStatus }) => {
      const { error } = await supabase
        .from("agenda_eventos")
        .update({ status } as never)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => invalidate(),
    onError: (err) => {
      toast.error("Erro ao atualizar status");
      console.error(err);
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("agenda_eventos").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Evento removido");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao remover (é preciso ser administrador)");
      console.error(err);
    },
  });

  return {
    eventos: query.data ?? [],
    loading: query.isLoading,
    create: create.mutate,
    reschedule: reschedule.mutate,
    updateStatus: updateStatus.mutate,
    remove: remove.mutate,
    refetch: query.refetch,
  };
}
