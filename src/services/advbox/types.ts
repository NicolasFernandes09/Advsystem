// Tipos espelham o que o n8n já grava hoje em public.clientes /
// public.casos_salario_maternidade (advbox_cliente_id, advbox_task_id,
// advbox_stage_id, advbox_step_id) — ver migration
// 20260718130600_advbox_fields.sql. Nenhum destes tipos ou métodos faz
// chamada HTTP: é só o contrato para uma integração direta futura, que hoje
// continua 100% feita pelo n8n.

export interface AdvboxClienteRef {
  advboxClienteId: string;
  nome: string;
  cpf: string | null;
}

export interface AdvboxTarefaRef {
  advboxTaskId: string;
  advboxStageId: string | null;
  advboxStepId: string | null;
  titulo: string;
  concluida: boolean;
}

export interface AdvboxHistoricoItem {
  data: string;
  descricao: string;
  autor: string | null;
}

// Contrato para uma futura integração direta com a API do Advbox (hoje
// só o n8n fala com o Advbox). Qualquer implementação real deve ser
// cuidadosa para não duplicar o que o n8n já sincroniza — o objetivo desta
// interface é permitir leitura/consulta a partir do app, não substituir o
// pipeline de escrita do n8n.
export interface AdvboxService {
  readonly nome: string;
  buscarCliente(advboxClienteId: string): Promise<AdvboxClienteRef | null>;
  listarTarefas(advboxCasoId: string): Promise<AdvboxTarefaRef[]>;
  listarHistorico(advboxCasoId: string): Promise<AdvboxHistoricoItem[]>;
}
