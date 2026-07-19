import type { AgendaEvento } from "@/lib/types";

// Extraído de agenda-manager.tsx (Fase 6) para ser testável sem depender
// de Date.now() nem de importar o componente (dnd-kit etc). Lembrete é só
// um destaque visual dentro do app — não existe canal de envio real
// (push/e-mail/SMS) ativo no projeto.
export function isLembreteAtivo(
  evento: Pick<AgendaEvento, "lembrete_minutos_antes" | "status" | "data_inicio">,
  agoraMs: number = Date.now(),
): boolean {
  if (!evento.lembrete_minutos_antes || evento.status !== "agendado") return false;
  const inicio = new Date(evento.data_inicio).getTime();
  const janelaMs = evento.lembrete_minutos_antes * 60000;
  return inicio > agoraMs && inicio - agoraMs <= janelaMs;
}
