import type { AgendaRecorrenciaFrequencia } from "@/lib/types";

// Extraído de use-agenda.ts (Fase 6) para poder ser testado sem importar o
// hook inteiro (react-query/supabase/toast). Usado para materializar as N
// ocorrências de um evento recorrente no momento da criação — cada
// ocorrência gerada é uma linha real e independente, não uma regra
// reprocessada depois.
export function proximaData(data: Date, frequencia: AgendaRecorrenciaFrequencia): Date {
  const proxima = new Date(data);
  if (frequencia === "diaria") proxima.setDate(proxima.getDate() + 1);
  else if (frequencia === "semanal") proxima.setDate(proxima.getDate() + 7);
  else proxima.setMonth(proxima.getMonth() + 1);
  return proxima;
}
