export type IaResultado = "viavel" | "nao_viavel" | "inconclusivo";

export interface IaAnaliseEntrada {
  categoriaSegurada: string | null;
  dpp: string | null;
  dataParto: string | null;
  numContribuicoesValidas: number | null;
  ultimaContribuicao: string | null;
  cnisResumo?: string | null;
}

export interface IaAnaliseSaida {
  resultado: IaResultado;
  teseSugerida: string | null;
  risco: string | null;
  complementacaoNecessaria: string | null;
}

// Contrato que qualquer motor de análise (regras hoje, LLM amanhã) implementa.
// Trocar de provider é trocar a implementação injetada — nada no hook ou na
// UI muda.
export interface IAJuridicaProvider {
  readonly nome: string;
  analisar(entrada: IaAnaliseEntrada): IaAnaliseSaida | Promise<IaAnaliseSaida>;
}
