import type { IaAnaliseEntrada, IaAnaliseSaida, IAJuridicaProvider } from "./types";

export type { IaAnaliseEntrada, IaAnaliseSaida } from "./types";

/**
 * Motor de regras determinístico para triagem inicial de viabilidade de
 * Salário-Maternidade. NÃO substitui análise jurídica humana — é uma
 * pré-triagem para priorizar a fila de "Análise Jurídica" no pipeline.
 *
 * Carências usadas são a regra geral simplificada (10 contribuições para
 * contribuinte individual/facultativa/MEI, carência dispensada para
 * empregada CLT, 10 meses de atividade para segurada especial rural,
 * período de graça de 12 meses para desempregada). Casos-limite (parto
 * prematuro, extensão do período de graça por desemprego involuntário
 * comprovado, etc.) devem ser tratados manualmente — por isso o motor
 * retorna "inconclusivo" em vez de arriscar um "não viável" precipitado
 * sempre que faltar dado ou o caso cair numa exceção conhecida.
 */
const CARENCIA_POR_CATEGORIA: Record<string, number> = {
  clt: 0,
  mei: 10,
  individual: 10,
  facultativa: 10,
  rural: 10,
};

const PERIODO_GRACA_MESES = 12;

function mesesEntre(a: Date, b: Date): number {
  return Math.abs((b.getFullYear() - a.getFullYear()) * 12 + (b.getMonth() - a.getMonth()));
}

export function analisarCaso(entrada: IaAnaliseEntrada): IaAnaliseSaida {
  const faltando: string[] = [];
  if (!entrada.categoriaSegurada) faltando.push("categoria da segurada");
  if (!entrada.dpp && !entrada.dataParto) faltando.push("DPP ou data do parto");

  if (faltando.length > 0) {
    return {
      resultado: "inconclusivo",
      teseSugerida: null,
      risco: "Não avaliável sem dados mínimos",
      complementacaoNecessaria: `Faltam: ${faltando.join(", ")}.`,
    };
  }

  const categoria = entrada.categoriaSegurada!.toLowerCase();
  const eventoStr = entrada.dataParto ?? entrada.dpp!;
  const evento = new Date(eventoStr);

  // Desempregada: depende do período de graça, não de carência por contribuições
  if (categoria === "desempregada") {
    if (!entrada.ultimaContribuicao) {
      return {
        resultado: "inconclusivo",
        teseSugerida: "Segurada em período de graça (desempregada)",
        risco: "Indeterminado sem data da última contribuição",
        complementacaoNecessaria: "Data da última contribuição / CNIS atualizado.",
      };
    }
    const ultimaContrib = new Date(entrada.ultimaContribuicao);
    const meses = mesesEntre(ultimaContrib, evento);
    if (meses <= PERIODO_GRACA_MESES) {
      return {
        resultado: "viavel",
        teseSugerida:
          "Segurada em período de graça — direito mantido por até 12 meses após a última contribuição",
        risco: "Baixo",
        complementacaoNecessaria: null,
      };
    }
    return {
      resultado: "inconclusivo",
      teseSugerida:
        "Possível extensão do período de graça (desemprego involuntário comprovado, 24–36 meses)",
      risco:
        "Médio-alto — depende de comprovação de desemprego involuntário (extrato do FGTS/seguro-desemprego)",
      complementacaoNecessaria:
        "Comprovante de desemprego involuntário para avaliar extensão do período de graça além de 12 meses.",
    };
  }

  // Rural: carência por atividade, mas precisa de prova material — sinalizar sempre a exigência
  if (categoria === "rural") {
    const carenciaOk = (entrada.numContribuicoesValidas ?? 0) >= CARENCIA_POR_CATEGORIA.rural;
    return {
      resultado: carenciaOk ? "viavel" : "inconclusivo",
      teseSugerida:
        "Segurada especial rural — carência por atividade rural (não por contribuição em pecúnia)",
      risco: carenciaOk
        ? "Médio — depende da qualidade da prova material"
        : "Alto — carência não comprovada",
      complementacaoNecessaria:
        "Prova material de atividade rural (contrato de arrendamento, notas de produtor, declaração de sindicato rural, etc.) cobrindo os últimos 10 meses.",
    };
  }

  const carenciaExigida = CARENCIA_POR_CATEGORIA[categoria] ?? 10;
  const contribuicoes = entrada.numContribuicoesValidas ?? 0;

  if (categoria === "clt") {
    return {
      resultado: "viavel",
      teseSugerida: "Segurada empregada (CLT) — carência dispensada por lei",
      risco: "Baixo",
      complementacaoNecessaria: null,
    };
  }

  if (entrada.numContribuicoesValidas == null) {
    return {
      resultado: "inconclusivo",
      teseSugerida: `Contribuinte ${categoria} — carência de ${carenciaExigida} contribuições`,
      risco: "Indeterminado sem CNIS",
      complementacaoNecessaria: "CNIS atualizado para contagem de contribuições válidas.",
    };
  }

  if (contribuicoes >= carenciaExigida) {
    return {
      resultado: "viavel",
      teseSugerida: `Contribuinte ${categoria} — carência de ${carenciaExigida} contribuições cumprida`,
      risco: "Baixo",
      complementacaoNecessaria: null,
    };
  }

  return {
    resultado: "nao_viavel",
    teseSugerida: `Contribuinte ${categoria} — carência de ${carenciaExigida} contribuições não cumprida (${contribuicoes}/${carenciaExigida})`,
    risco: "Alto",
    complementacaoNecessaria: `Complementação de ${carenciaExigida - contribuicoes} contribuição(ões), quando permitido (GPS complementar).`,
  };
}

export const ruleBasedProvider: IAJuridicaProvider = {
  nome: "rule_based",
  analisar: analisarCaso,
};
