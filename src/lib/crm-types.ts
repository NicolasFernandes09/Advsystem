export interface Lead {
  id: string;
  user_id: string;
  nome: string;
  cpf: string | null;
  telefone: string | null;
  whatsapp: string | null;
  email: string | null;
  endereco: string | null;
  cidade: string | null;
  estado: string | null;
  categoria_segurada: string | null;
  dpp: string | null;
  data_parto: string | null;
  contribuicao_direito: string | null;
  tese: string | null;
  viabilidade: string | null;
  risco: string | null;
  observacoes_juridicas: string | null;
  necessidade_complementacao: string | null;
  gps: string | null;
  pendencias_juridicas: string | null;
  origem: string | null;
  campanha: string | null;
  cpl: number | null;
  responsavel: string | null;
  chance_fechamento: number;
  score: number;
  temperatura: "frio" | "morno" | "quente" | null;
  pipeline_stage: string;
  pipeline_order: number;
  prioridade: string;
  tags: string[];
  observacoes: string | null;
  data_entrada: string;
  created_at: string;
  updated_at: string;
}

export interface LeadDocument {
  id: string;
  lead_id: string;
  nome: string;
  tipo: string | null;
  url: string | null;
  status: string;
  created_at: string;
}

export interface LeadHistory {
  id: string;
  lead_id: string;
  user_id: string | null;
  tipo: string;
  descricao: string;
  dados: Record<string, unknown>;
  created_at: string;
}

export const PIPELINE_STAGES = [
  { id: "lead_novo", label: "Lead Novo" },
  { id: "em_atendimento", label: "Em Atendimento" },
  { id: "qualificado", label: "Qualificado" },
  { id: "aguardando_documentos", label: "Aguardando Documentos" },
  { id: "analise_juridica", label: "Análise Jurídica" },
  { id: "contrato_enviado", label: "Contrato Enviado" },
  { id: "contrato_assinado", label: "Contrato Assinado" },
  { id: "nao_fechou", label: "Não Fechou" },
  { id: "followup", label: "Follow-up" },
  { id: "nao_qualificado", label: "Não Qualificado" },
] as const;

export const CATEGORIAS_SEGURADA = [
  { value: "clt", label: "CLT" },
  { value: "mei", label: "MEI" },
  { value: "facultativa", label: "Facultativa" },
  { value: "desempregada", label: "Desempregada" },
  { value: "rural", label: "Rural" },
  { value: "individual", label: "Individual" },
] as const;

export const ESTADOS_BR = [
  "AC",
  "AL",
  "AP",
  "AM",
  "BA",
  "CE",
  "DF",
  "ES",
  "GO",
  "MA",
  "MT",
  "MS",
  "MG",
  "PA",
  "PB",
  "PR",
  "PE",
  "PI",
  "RJ",
  "RN",
  "RS",
  "RO",
  "RR",
  "SC",
  "SP",
  "SE",
  "TO",
] as const;
