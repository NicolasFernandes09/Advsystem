import { describe, it, expect } from "vitest";
import { mapAdvboxStageToPipelineStage, inferirTipoAgendaFromTarefa } from "./mapping";

describe("mapAdvboxStageToPipelineStage", () => {
  it("retorna null para advboxStageId nulo", () => {
    expect(mapAdvboxStageToPipelineStage(null)).toBeNull();
  });

  it("retorna null quando o estágio não está mapeado (mapa vazio até haver IDs reais)", () => {
    expect(mapAdvboxStageToPipelineStage("qualquer-id")).toBeNull();
  });
});

describe("inferirTipoAgendaFromTarefa", () => {
  it("reconhece audiência por palavra-chave, ignorando maiúsculas/acentos na entrada", () => {
    expect(inferirTipoAgendaFromTarefa("Audiência de Instrução")).toBe("audiencia");
    expect(inferirTipoAgendaFromTarefa("AUDIENCIA una")).toBe("audiencia");
  });

  it("reconhece protocolo, prazo, retorno e cobrança", () => {
    expect(inferirTipoAgendaFromTarefa("Fazer protocolo do requerimento")).toBe("protocolo");
    expect(inferirTipoAgendaFromTarefa("Prazo para recurso")).toBe("prazo");
    expect(inferirTipoAgendaFromTarefa("Retorno ao cliente")).toBe("retorno");
    expect(inferirTipoAgendaFromTarefa("Cobrança de honorários")).toBe("cobranca");
  });

  it("cai em 'atendimento' quando nenhuma palavra-chave é encontrada", () => {
    expect(inferirTipoAgendaFromTarefa("Reunião interna sobre o caso")).toBe("atendimento");
  });

  it("usa a primeira palavra-chave que casar quando o título tem mais de uma", () => {
    expect(inferirTipoAgendaFromTarefa("Audiência com prazo apertado")).toBe("audiencia");
  });
});
