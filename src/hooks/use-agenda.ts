import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { AgendaEvento, AgendaStatus, AgendaTipo } from "@/lib/types";
import { toast } from "sonner";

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
    }) => {
      const { error } = await supabase
        .from("agenda_eventos")
        .insert({ ...payload, user_id: user?.id } as never);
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
