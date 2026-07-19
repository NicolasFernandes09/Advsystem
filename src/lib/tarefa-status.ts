import type { Tarefa, TarefaStatus } from "@/lib/types";

// Extraído de tarefas.tsx (Fase 6) — antes existia como a mesma expressão
// duplicada em dois lugares (resumo de atrasadas + destaque de cada linha),
// com risco real de as duas cópias divergirem numa mudança futura.
const CONCLUIDAS: TarefaStatus[] = ["concluida", "cancelada"];

export function isTarefaAtrasada(
  tarefa: Pick<Tarefa, "status" | "prazo">,
  hojeIso: string = new Date().toISOString().slice(0, 10),
): boolean {
  if (CONCLUIDAS.includes(tarefa.status)) return false;
  if (!tarefa.prazo) return false;
  return tarefa.prazo < hojeIso;
}

export function contarTarefasAtrasadas(
  tarefas: Pick<Tarefa, "status" | "prazo">[],
  hojeIso: string = new Date().toISOString().slice(0, 10),
): number {
  return tarefas.filter((t) => isTarefaAtrasada(t, hojeIso)).length;
}
