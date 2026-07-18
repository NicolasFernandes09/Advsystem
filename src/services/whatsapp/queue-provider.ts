import { supabase } from "@/integrations/supabase/client";
import type { EnviarMensagemInput, EnviarMensagemResultado, WhatsappProvider } from "./types";

/**
 * Implementação da Fase 6: só enfileira em public.mensagens com
 * status = 'fila'. NÃO chama nenhuma API de WhatsApp real — é a
 * arquitetura pedida, pronta para um provider real (Twilio, Z-API, WhatsApp
 * Business Cloud API) ser plugado no lugar deste sem tocar em quem o chama.
 */
export const queueProvider: WhatsappProvider = {
  nome: "queue",
  async enviar({ clienteId, mensagem }: EnviarMensagemInput): Promise<EnviarMensagemResultado> {
    const { data, error } = await supabase
      .from("mensagens")
      .insert({ cliente_id: clienteId, tipo: "whatsapp", mensagem, status: "fila" } as never)
      .select("id, status")
      .single();

    if (error) throw error;
    const row = data as { id: string; status: "fila" | "enviado" | "erro" };
    return { id: row.id, status: row.status };
  },
};
