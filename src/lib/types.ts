// =============================================
// Tipos centrais do sistema — novas tabelas
// =============================================

export interface Cliente {
  id: string;
  user_id: string;
  advbox_cliente_id: string | null;
  nome: string;
  cpf: string | null;
  telefone: string | null;
  whatsapp: string | null;
  email: string | null;
  endereco: string | null;
  cidade: string | null;
  estado: string | null;
  origem: string | null;
  campanha: string | null;
  responsavel: string | null;
  temperatura: string | null;
  pipeline_stage: string;
  pipeline_order: number;
  prioridade: string;
  score: number;
  chance_fechamento: number;
  cpl: number | null;
  tags: string[];
  observacoes: string | null;
  data_entrada: string;
  created_at: string;
  updated_at: string;
}

export interface CasoSalarioMaternidade {
  id: string;
  cliente_id: string;
  user_id: string;
  categoria_segurada: string | null;
  dpp: string | null;
  data_parto: string | null;
  qualidade_segurada: string | null;
  ultima_contribuicao: string | null;
  contribuicao_direito: string | null;
  periodo_graca: string | null;
  gps_complementar: string | null;
  num_contribuicoes_validas: number;
  tese: string | null;
  viabilidade: string | null;
  risco: string | null;
  observacoes_juridicas: string | null;
  estrategia_administrativa: string | null;
  estrategia_judicial: string | null;
  numero_protocolo: string | null;
  data_protocolo: string | null;
  status_inss: string | null;
  exigencias: string | null;
  prazo_exigencia: string | null;
  resultado_administrativo: string | null;
  processo_judicial: string | null;
  fase_judicial: string | null;
  sentenca: string | null;
  recurso_judicial: string | null;
  implantacao_judicial: string | null;
  rpv: string | null;
  pipeline_stage: string;
  pipeline_order: number;
  prioridade: string;
  vendedora: string | null;
  responsavel: string | null;
  tags: string[];
  observacoes: string | null;
  data_entrada: string;
  data_fechamento: string | null;
  data_protocolo_ts: string | null;
  data_faturamento: string | null;
  data_concessao: string | null;
  created_at: string;
  updated_at: string;
  // Joined from clientes (populated by hooks)
  cliente?: Cliente;
}

export interface HistoricoOperacional {
  id: string;
  cliente_id: string;
  caso_sm_id: string | null;
  user_id: string | null;
  tipo: string;
  descricao: string;
  dados: Record<string, unknown>;
  created_at: string;
}

export interface Faturamento {
  id: string;
  cliente_id: string;
  caso_sm_id: string | null;
  user_id: string | null;
  tipo: string;
  descricao: string | null;
  valor: number;
  status: string;
  data_vencimento: string | null;
  data_pagamento: string | null;
  created_at: string;
  updated_at: string;
}

export interface Colaborador {
  id: string;
  user_id: string | null;
  nome: string;
  email: string | null;
  telefone: string | null;
  cargo: string | null;
  departamento: string | null;
  data_admissao: string | null;
  ativo: boolean;
  comissao_percentual: number;
  avatar_url: string | null;
  created_at: string;
  updated_at: string;
}

// =============================================
// Módulos operacionais (Documentos, Agenda, Follow-up, Contratos)
// =============================================

export type DocumentoStatus = "pendente" | "recebido" | "rejeitado" | "aprovado";

export interface Documento {
  id: string;
  cliente_id: string;
  caso_id: string | null;
  nome: string;
  tipo_documento: string | null;
  arquivo_url: string | null;
  status: DocumentoStatus;
  observacao: string | null;
  user_id: string | null;
  created_at: string;
  updated_at: string;
}

export type AgendaTipo =
  | "atendimento"
  | "protocolo"
  | "audiencia"
  | "prazo"
  | "retorno"
  | "cobranca";
export type AgendaStatus = "agendado" | "concluido" | "cancelado";

export interface AgendaEvento {
  id: string;
  titulo: string;
  descricao: string | null;
  responsavel_id: string | null;
  cliente_id: string | null;
  caso_id: string | null;
  data_inicio: string;
  data_fim: string | null;
  tipo: AgendaTipo;
  status: AgendaStatus;
  recorrencia_id: string | null;
  lembrete_minutos_antes: number | null;
  user_id: string | null;
  created_at: string;
  updated_at: string;
}

export type AgendaRecorrenciaFrequencia = "diaria" | "semanal" | "mensal";

export type FollowupTipo = "whatsapp" | "ligacao" | "email";
export type FollowupStatus = "pendente" | "executado" | "cancelado";

export interface Followup {
  id: string;
  cliente_id: string;
  caso_id: string | null;
  responsavel_id: string | null;
  tipo: FollowupTipo;
  mensagem: string | null;
  status: FollowupStatus;
  data_agendada: string;
  executado_em: string | null;
  user_id: string | null;
  created_at: string;
  updated_at: string;
}

export type TarefaPrioridade = "baixa" | "media" | "alta" | "urgente";
export type TarefaStatus = "pendente" | "em_andamento" | "concluida" | "cancelada";

export interface Tarefa {
  id: string;
  titulo: string;
  descricao: string | null;
  responsavel_id: string | null;
  cliente_id: string | null;
  caso_id: string | null;
  prazo: string | null;
  prioridade: TarefaPrioridade;
  status: TarefaStatus;
  concluida_em: string | null;
  user_id: string | null;
  created_at: string;
  updated_at: string;
}

export type ContratoStatus = "rascunho" | "enviado" | "assinado";

export interface Contrato {
  id: string;
  cliente_id: string;
  caso_id: string | null;
  tipo_contrato: string;
  arquivo_pdf: string | null;
  status: ContratoStatus;
  data_envio: string | null;
  data_assinatura: string | null;
  user_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface ContratoTemplate {
  id: string;
  categoria: string;
  nome: string;
  corpo_clausulas: string;
  versao: number;
  ativo: boolean;
  user_id: string | null;
  created_at: string;
}

// =============================================
// Fase 6 — WhatsApp (arquitetura, sem envio real)
// =============================================

export type MensagemTipo = "whatsapp" | "sms" | "email";
export type MensagemStatus = "fila" | "enviado" | "erro";

export interface Mensagem {
  id: string;
  cliente_id: string;
  tipo: MensagemTipo;
  mensagem: string;
  status: MensagemStatus;
  erro_detalhe: string | null;
  tentativas: number;
  ultima_tentativa_em: string | null;
  enviado_em: string | null;
  user_id: string | null;
  created_at: string;
}

// =============================================
// Fase 7 — IA Jurídica (arquitetura, motor de regras por enquanto)
// =============================================

export type IaResultado = "viavel" | "nao_viavel" | "inconclusivo";

export interface IaAnalise {
  id: string;
  caso_id: string;
  entrada: Record<string, unknown>;
  resultado: IaResultado | null;
  tese_sugerida: string | null;
  risco: string | null;
  complementacao_necessaria: string | null;
  provider: string;
  user_id: string | null;
  created_at: string;
}
