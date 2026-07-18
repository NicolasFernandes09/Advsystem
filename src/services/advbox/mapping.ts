import type { AgendaTipo } from "@/lib/types";

/**
 * Mapeamento Advbox ↔ sistema (Etapa 8). Funções puras, sem I/O — só
 * documentam a correspondência esperada entre os identificadores do Advbox
 * e os enums já usados no schema (public.pipeline_stage /
 * casos_salario_maternidade.pipeline_stage). Preencher os `Record` abaixo
 * quando você tiver os IDs reais de estágio/etapa do Advbox — hoje ficam
 * como identidade (retornam o próprio valor) para não inventar um mapeamento
 * que eu não posso validar sem acesso à conta.
 */

// Chave: advbox_stage_id (texto vindo do Advbox) → pipeline_stage do sistema.
// Preencher conforme os estágios reais do funil configurado no Advbox.
export const ADVBOX_STAGE_TO_PIPELINE: Record<string, string> = {};

export function mapAdvboxStageToPipelineStage(advboxStageId: string | null): string | null {
  if (!advboxStageId) return null;
  return ADVBOX_STAGE_TO_PIPELINE[advboxStageId] ?? null;
}

// Tarefas do Advbox não têm uma tipagem 1:1 com public.agenda_tipo — mapear
// por palavra-chave no título da tarefa é uma heurística razoável até
// existir um campo de categoria real vindo da API.
const TAREFA_KEYWORD_TO_TIPO: [RegExp, AgendaTipo][] = [
  [/audi[êe]ncia/i, "audiencia"],
  [/protocolo/i, "protocolo"],
  [/prazo/i, "prazo"],
  [/retorno/i, "retorno"],
  [/cobran[çc]a/i, "cobranca"],
];

export function inferirTipoAgendaFromTarefa(titulo: string): AgendaTipo {
  for (const [re, tipo] of TAREFA_KEYWORD_TO_TIPO) {
    if (re.test(titulo)) return tipo;
  }
  return "atendimento";
}
