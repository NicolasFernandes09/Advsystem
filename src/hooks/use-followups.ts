import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { Followup, FollowupStatus, FollowupTipo } from "@/lib/types";
import { toast } from "sonner";

const PAGE_SIZE = 20;

export function useFollowups(status?: FollowupStatus) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);

  const queryKey = ["followups", status ?? "all", page] as const;

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      let q = supabase
        .from("followups")
        .select("*, cliente:clientes(nome, telefone, whatsapp)", { count: "exact" })
        .order("data_agendada", { ascending: true })
        .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);

      if (status) q = q.eq("status", status);

      const { data, error, count } = await q;
      if (error) throw error;
      return {
        rows: (data ?? []) as (Followup & {
          cliente: { nome: string; telefone: string | null; whatsapp: string | null } | null;
        })[],
        count: count ?? 0,
      };
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["followups"] });

  const create = useMutation({
    mutationFn: async (payload: {
      cliente_id: string;
      caso_id?: string | null;
      responsavel_id?: string | null;
      tipo: FollowupTipo;
      mensagem?: string | null;
      data_agendada: string;
    }) => {
      const { error } = await supabase
        .from("followups")
        .insert({ ...payload, user_id: user?.id } as never);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Follow-up agendado");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao agendar follow-up");
      console.error(err);
    },
  });

  const markExecuted = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("followups")
        .update({ status: "executado", executado_em: new Date().toISOString() } as never)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Follow-up concluído");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao concluir follow-up");
      console.error(err);
    },
  });

  const cancel = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase
        .from("followups")
        .update({ status: "cancelado" } as never)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => invalidate(),
    onError: (err) => {
      toast.error("Erro ao cancelar follow-up");
      console.error(err);
    },
  });

  return {
    followups: query.data?.rows ?? [],
    count: query.data?.count ?? 0,
    loading: query.isLoading,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    create: create.mutate,
    markExecuted: markExecuted.mutate,
    cancel: cancel.mutate,
    refetch: query.refetch,
  };
}
