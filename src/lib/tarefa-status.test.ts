import { describe, it, expect } from "vitest";
import { isTarefaAtrasada, contarTarefasAtrasadas } from "./tarefa-status";

const HOJE = "2026-07-18";

describe("isTarefaAtrasada", () => {
  it("é atrasada quando o prazo já passou e a tarefa está pendente", () => {
    expect(isTarefaAtrasada({ status: "pendente", prazo: "2026-07-01" }, HOJE)).toBe(true);
  });

  it("é atrasada quando está em andamento e o prazo já passou", () => {
    expect(isTarefaAtrasada({ status: "em_andamento", prazo: "2026-07-01" }, HOJE)).toBe(true);
  });

  it("não é atrasada se o prazo é hoje", () => {
    expect(isTarefaAtrasada({ status: "pendente", prazo: HOJE }, HOJE)).toBe(false);
  });

  it("não é atrasada se o prazo é no futuro", () => {
    expect(isTarefaAtrasada({ status: "pendente", prazo: "2026-08-01" }, HOJE)).toBe(false);
  });

  it("nunca é atrasada sem prazo definido", () => {
    expect(isTarefaAtrasada({ status: "pendente", prazo: null }, HOJE)).toBe(false);
  });

  it("concluída nunca é atrasada, mesmo com prazo vencido", () => {
    expect(isTarefaAtrasada({ status: "concluida", prazo: "2026-01-01" }, HOJE)).toBe(false);
  });

  it("cancelada nunca é atrasada, mesmo com prazo vencido", () => {
    expect(isTarefaAtrasada({ status: "cancelada", prazo: "2026-01-01" }, HOJE)).toBe(false);
  });
});

describe("contarTarefasAtrasadas", () => {
  it("conta só as tarefas realmente atrasadas na lista", () => {
    const tarefas = [
      { status: "pendente" as const, prazo: "2026-07-01" },
      { status: "concluida" as const, prazo: "2026-01-01" },
      { status: "em_andamento" as const, prazo: "2026-09-01" },
      { status: "em_andamento" as const, prazo: "2026-06-15" },
    ];
    expect(contarTarefasAtrasadas(tarefas, HOJE)).toBe(2);
  });

  it("retorna 0 para lista vazia", () => {
    expect(contarTarefasAtrasadas([], HOJE)).toBe(0);
  });
});
