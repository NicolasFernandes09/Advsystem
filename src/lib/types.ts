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
