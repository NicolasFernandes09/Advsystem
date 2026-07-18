export interface EnviarMensagemInput {
  clienteId: string;
  mensagem: string;
}

export interface EnviarMensagemResultado {
  id: string;
  status: "fila" | "enviado" | "erro";
}

// Contrato que qualquer canal de envio (fila local hoje, WhatsApp Business
// API / Twilio / Z-API amanhã) implementa. A UI e os hooks só conhecem essa
// interface — trocar de provedor não deve exigir mudança fora de
// src/services/whatsapp.
export interface WhatsappProvider {
  readonly nome: string;
  enviar(input: EnviarMensagemInput): Promise<EnviarMensagemResultado>;
}
