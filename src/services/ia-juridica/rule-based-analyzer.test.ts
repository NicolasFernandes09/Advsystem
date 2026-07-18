import { describe, it, expect } from "vitest";
import { analisarCaso } from "./rule-based-analyzer";

describe("analisarCaso — motor de regras de viabilidade SM", () => {
  it("retorna inconclusivo quando faltam dados mínimos", () => {
    const saida = analisarCaso({
      categoriaSegurada: null,
      dpp: null,
      dataParto: null,
      numContribuicoesValidas: null,
      ultimaContribuicao: null,
    });
    expect(saida.resultado).toBe("inconclusivo");
  });

  it("segurada CLT é sempre viável (carência dispensada por lei)", () => {
    const saida = analisarCaso({
      categoriaSegurada: "clt",
      dpp: null,
      dataParto: "2026-06-01",
      numContribuicoesValidas: null,
      ultimaContribuicao: null,
    });
    expect(saida.resultado).toBe("viavel");
    expect(saida.risco).toBe("Baixo");
  });

  it("contribuinte individual com carência cumprida (>=10) é viável", () => {
    const saida = analisarCaso({
      categoriaSegurada: "individual",
      dpp: null,
      dataParto: "2026-06-01",
      numContribuicoesValidas: 12,
      ultimaContribuicao: null,
    });
    expect(saida.resultado).toBe("viavel");
  });

  it("contribuinte individual com carência insuficiente é não viável e informa o déficit", () => {
    const saida = analisarCaso({
      categoriaSegurada: "individual",
      dpp: null,
      dataParto: "2026-06-01",
      numContribuicoesValidas: 4,
      ultimaContribuicao: null,
    });
    expect(saida.resultado).toBe("nao_viavel");
    expect(saida.complementacaoNecessaria).toContain("6");
  });

  it("desempregada dentro do período de graça (12 meses) é viável", () => {
    const saida = analisarCaso({
      categoriaSegurada: "desempregada",
      dpp: null,
      dataParto: "2026-06-01",
      numContribuicoesValidas: null,
      ultimaContribuicao: "2026-01-01",
    });
    expect(saida.resultado).toBe("viavel");
  });

  it("desempregada fora do período de graça padrão é inconclusivo (pode ter extensão)", () => {
    const saida = analisarCaso({
      categoriaSegurada: "desempregada",
      dpp: null,
      dataParto: "2026-06-01",
      numContribuicoesValidas: null,
      ultimaContribuicao: "2024-01-01",
    });
    expect(saida.resultado).toBe("inconclusivo");
  });

  it("rural com carência de atividade cumprida é viável (mas risco médio pela prova material)", () => {
    const saida = analisarCaso({
      categoriaSegurada: "rural",
      dpp: null,
      dataParto: "2026-06-01",
      numContribuicoesValidas: 12,
      ultimaContribuicao: null,
    });
    expect(saida.resultado).toBe("viavel");
    expect(saida.risco).toContain("prova material");
  });

  it("categoria desconhecida sem CNIS é inconclusivo, não nao_viavel (evita falso negativo)", () => {
    const saida = analisarCaso({
      categoriaSegurada: "mei",
      dpp: null,
      dataParto: "2026-06-01",
      numContribuicoesValidas: null,
      ultimaContribuicao: null,
    });
    expect(saida.resultado).toBe("inconclusivo");
  });
});
