export type { IaAnaliseEntrada, IaAnaliseSaida, IaResultado, IAJuridicaProvider } from "./types";
export { analisarCaso, ruleBasedProvider } from "./rule-based-analyzer";
export { openAiProvider } from "./openai-analyzer";

import { ruleBasedProvider } from "./rule-based-analyzer";
import type { IAJuridicaProvider } from "./types";

// Provider ativo do sistema hoje. Trocar aqui (ex: para openAiProvider,
// quando implementado) é o único ponto de mudança para religar a Fase 7.
export const iaJuridicaProvider: IAJuridicaProvider = ruleBasedProvider;
