import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Mensagem } from "@/lib/types";
import { toast } from "sonner";

// Leitura + gestão da fila de mensagens (Fase 6/Etapa 7 — arquitetura). O
// enfileiramento em si acontece via src/services/whatsapp
// (WhatsappProvider.enviar), não aqui — este hook cuida do estado da fila
// (listar, reenviar) depois que a mensagem já existe.
export function useMensagens(clienteId?: string) {
  const queryClient = useQueryClient();
  const queryKey = ["mensagens", clienteId ?? "all"] as const;

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      let q = supabase
        .from("mensagens")
        .select("*, cliente:clientes(nome)")
        .order("created_at", { ascending: false })
        .limit(50);
      if (clienteId) q = q.eq("cliente_id", clienteId);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as (Mensagem & { cliente: { nome: string } | null })[];
    },
  });

  const invalidate = () => queryClient.invalidateQueries({ queryKey: ["mensagens"] });

  const reenviar = useMutation({
    mutationFn: async (mensagem: Mensagem) => {
      const { error } = await supabase
        .from("mensagens")
        .update({
          status: "fila",
          tentativas: mensagem.tentativas + 1,
          ultima_tentativa_em: new Date().toISOString(),
          erro_detalhe: null,
        } as never)
        .eq("id", mensagem.id);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Mensagem colocada de volta na fila");
      invalidate();
    },
    onError: (err) => {
      toast.error("Erro ao reenviar mensagem");
      console.error(err);
    },
  });

  return {
    mensagens: query.data ?? [],
    loading: query.isLoading,
    reenviar: reenviar.mutate,
    refetch: query.refetch,
    invalidate,
  };
}
