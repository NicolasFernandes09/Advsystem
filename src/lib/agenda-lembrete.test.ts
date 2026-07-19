import { describe, it, expect } from "vitest";
import { isLembreteAtivo } from "./agenda-lembrete";

const AGORA = new Date("2026-07-18T10:00:00.000Z").getTime();

describe("isLembreteAtivo", () => {
  it("ativo quando o evento começa dentro da janela de lembrete", () => {
    const evento = {
      status: "agendado" as const,
      lembrete_minutos_antes: 30,
      data_inicio: "2026-07-18T10:20:00.000Z", // 20 min à frente
    };
    expect(isLembreteAtivo(evento, AGORA)).toBe(true);
  });

  it("inativo quando o evento começa fora da janela (muito no futuro)", () => {
    const evento = {
      status: "agendado" as const,
      lembrete_minutos_antes: 30,
      data_inicio: "2026-07-18T12:00:00.000Z", // 2h à frente
    };
    expect(isLembreteAtivo(evento, AGORA)).toBe(false);
  });

  it("inativo quando o evento já passou", () => {
    const evento = {
      status: "agendado" as const,
      lembrete_minutos_antes: 30,
      data_inicio: "2026-07-18T09:00:00.000Z",
    };
    expect(isLembreteAtivo(evento, AGORA)).toBe(false);
  });

  it("inativo sem lembrete configurado", () => {
    const evento = {
      status: "agendado" as const,
      lembrete_minutos_antes: null,
      data_inicio: "2026-07-18T10:20:00.000Z",
    };
    expect(isLembreteAtivo(evento, AGORA)).toBe(false);
  });

  it("inativo quando o evento não está mais 'agendado' (concluído/cancelado)", () => {
    const dentroDaJanela = {
      lembrete_minutos_antes: 30,
      data_inicio: "2026-07-18T10:20:00.000Z",
    };
    expect(isLembreteAtivo({ ...dentroDaJanela, status: "concluido" }, AGORA)).toBe(false);
    expect(isLembreteAtivo({ ...dentroDaJanela, status: "cancelado" }, AGORA)).toBe(false);
  });

  it("ativo exatamente na borda da janela (inclusive)", () => {
    const evento = {
      status: "agendado" as const,
      lembrete_minutos_antes: 30,
      data_inicio: "2026-07-18T10:30:00.000Z", // exatamente 30 min à frente
    };
    expect(isLembreteAtivo(evento, AGORA)).toBe(true);
  });
});
