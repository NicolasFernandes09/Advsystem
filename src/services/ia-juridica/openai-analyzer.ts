import type { IaAnaliseEntrada, IaAnaliseSaida, IAJuridicaProvider } from "./types";

/**
 * Placeholder para a Fase 7 (conexão futura com OpenAI). Implementa o mesmo
 * IAJuridicaProvider do motor de regras, então trocar o provider ativo em
 * src/services/ia-juridica/index.ts é a única mudança necessária quando essa
 * integração for ligada de verdade — nenhuma chamada de rede é feita aqui.
 */
export const openAiProvider: IAJuridicaProvider = {
  nome: "openai",
  analisar(_entrada: IaAnaliseEntrada): IaAnaliseSaida {
    throw new Error(
      "openAiProvider ainda não está implementado — esta é só a interface para a Fase 7 futura. Use ruleBasedProvider.",
    );
  },
};
