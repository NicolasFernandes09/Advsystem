import { describe, it, expect } from "vitest";
import { proximaData } from "./agenda-recorrencia";

describe("proximaData", () => {
  it("soma 1 dia para frequência diária", () => {
    const base = new Date("2026-07-18T09:00:00.000Z");
    const proxima = proximaData(base, "diaria");
    expect(proxima.toISOString()).toBe("2026-07-19T09:00:00.000Z");
  });

  it("soma 7 dias para frequência semanal", () => {
    const base = new Date("2026-07-18T09:00:00.000Z");
    const proxima = proximaData(base, "semanal");
    expect(proxima.toISOString()).toBe("2026-07-25T09:00:00.000Z");
  });

  it("soma 1 mês para frequência mensal, preservando dia e hora", () => {
    const base = new Date("2026-07-18T09:00:00.000Z");
    const proxima = proximaData(base, "mensal");
    expect(proxima.getUTCMonth()).toBe(7); // agosto (0-indexed)
    expect(proxima.getUTCDate()).toBe(18);
    expect(proxima.getUTCHours()).toBe(9);
  });

  it("não muta a data original recebida", () => {
    const base = new Date("2026-07-18T09:00:00.000Z");
    const baseIsoAntes = base.toISOString();
    proximaData(base, "diaria");
    expect(base.toISOString()).toBe(baseIsoAntes);
  });

  it("lida corretamente com virada de mês (mensal em 31/01)", () => {
    // JS normaliza dias que não existem no mês seguinte (ex.: 31/02 não
    // existe) "estourando" para o mês depois — comportamento nativo do
    // Date, documentado aqui para não ser confundido com bug depois.
    const base = new Date("2026-01-31T09:00:00.000Z");
    const proxima = proximaData(base, "mensal");
    expect(proxima.getUTCMonth()).toBe(2); // março, não fevereiro
  });
});
