export type { EnviarMensagemInput, EnviarMensagemResultado, WhatsappProvider } from "./types";
export { queueProvider } from "./queue-provider";

import { queueProvider } from "./queue-provider";
import type { WhatsappProvider } from "./types";

// Provider ativo hoje. Trocar por um provider real (ex: Z-API/Twilio) é o
// único ponto de mudança necessário para ligar o envio de verdade.
export const whatsappProvider: WhatsappProvider = queueProvider;
