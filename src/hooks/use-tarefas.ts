import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import type { Tarefa, TarefaPrioridade, TarefaStatus } from "@/lib/types";
import { toast } from "sonner";

const PAGE_SIZE = 20;

interface TarefasFilter {
  status?: TarefaStatus;
  responsavelId?: string;
}

type TarefaComResponsavel = Tarefa & {
  responsavel: { nome: string } | null;
  cliente: { nome: string } | null;
};

export function useTarefas(filter: TarefasFilter = {}) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [page, setPage] = useState(0);

  const queryKey = ["tarefas", filter.status ?? null, filter.responsavelId ?? null, page] as const;

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      let q = supabase
        .from("tarefas")
        .select("*, responsavel:colaboradores(nome), cliente:clientes(nome)", { count: "exact" })
        .order("prazo", { ascending: true, nullsFirst: false })
        .order("created_at", { ascending: false })
        .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);

      if (filter.status) q = q.eq("status", filter.status);
      if (filter.responsavelId) q = q.eq("responsavel_id", filter.responsavelId);

      const { data, error, count } = await q;
      if (error) throw error;
      return { rows: (data ?? []) as TarefaComResponsavel[], count: count ?? 0 };
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["tarefas"] });

  const create = useMutation({
    mutationFn: async (payload: {
      titulo: string;
      descricao?: string | null;
      responsavel_id?: string | null;
      cliente_id?: string | null;
      caso_id?: string | null;
      prazo?: string | null;
      prioridade?: TarefaPrioridade;
    }) => {
      const { error } = await supabase
        .from("tarefas")
        .insert({ ...payload, user_id: user?.id } as never);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Tarefa criada");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao criar tarefa");
      console.error(err);
    },
  });

  const updateStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: TarefaStatus }) => {
      const patch: Record<string, unknown> = { status };
      if (status === "concluida") patch.concluida_em = new Date().toISOString();
      const { error } = await supabase
        .from("tarefas")
        .update(patch as never)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => invalidate(),
    onError: (err) => {
      toast.error("Erro ao atualizar tarefa");
      console.error(err);
    },
  });

  const update = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<Tarefa> }) => {
      const { error } = await supabase
        .from("tarefas")
        .update(data as never)
        .eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Tarefa atualizada");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao atualizar tarefa");
      console.error(err);
    },
  });

  const remove = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("tarefas").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Tarefa removida");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao remover (é preciso ser administrador)");
      console.error(err);
    },
  });

  return {
    tarefas: query.data?.rows ?? [],
    count: query.data?.count ?? 0,
    loading: query.isLoading,
    page,
    setPage,
    pageSize: PAGE_SIZE,
    create: create.mutate,
    updateStatus: updateStatus.mutate,
    update: update.mutate,
    remove: remove.mutate,
    refetch: query.refetch,
  };
}
