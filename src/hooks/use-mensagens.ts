import { useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Mensagem } from "@/lib/types";

// Leitura da fila de mensagens (Fase 6 — arquitetura). O enfileiramento em
// si acontece via src/services/whatsapp (WhatsappProvider.enqueue), não
// diretamente aqui, para manter o hook só como camada de leitura/estado da UI.
export function useMensagens(clienteId?: string) {
  const queryClient = useQueryClient();
  const queryKey = ["mensagens", clienteId ?? "all"] as const;

  const query = useQuery({
    queryKey,
    queryFn: async () => {
      let q = supabase
        .from("mensagens")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(50);
      if (clienteId) q = q.eq("cliente_id", clienteId);
      const { data, error } = await q;
      if (error) throw error;
      return (data ?? []) as Mensagem[];
    },
  });

  return {
    mensagens: query.data ?? [],
    loading: query.isLoading,
    refetch: query.refetch,
    invalidate: () => queryClient.invalidateQueries({ queryKey: ["mensagens"] }),
  };
}
