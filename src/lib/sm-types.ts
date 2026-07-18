export interface SmCliente {
  id: string;
  user_id: string;
  nome: string;
  cpf: string | null;
  telefone: string | null;
  whatsapp: string | null;
  endereco: string | null;
  cidade: string | null;
  estado: string | null;
  email: string | null;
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
  valor_honorarios: number;
  valor_faturamento: number;
  valor_pagamentos: number;
  status_financeiro: string;
  origem: string | null;
  campanha: string | null;
  responsavel: string | null;
  vendedora: string | null;
  pipeline_stage: string;
  pipeline_order: number;
  prioridade: string;
  tags: string[];
  observacoes: string | null;
  data_entrada: string;
  data_fechamento: string | null;
  data_protocolo_ts: string | null;
  data_faturamento: string | null;
  data_concessao: string | null;
  created_at: string;
  updated_at: string;
}

export interface SmDocumento {
  id: string;
  cliente_id: string;
  nome: string;
  tipo: string | null;
  url: string | null;
  status: string;
  obrigatorio: boolean;
  created_at: string;
}

export interface SmHistorico {
  id: string;
  cliente_id: string;
  user_id: string | null;
  tipo: string;
  descricao: string;
  dados: Record<string, unknown>;
  created_at: string;
}

export const SM_PIPELINE_GROUPS = [
  {
    label: "Pré-contrato",
    stages: [
      {
        id: "lead_novo",
        label: "Lead Novo",
        color: "bg-blue-500/10 text-blue-700 border-blue-200",
      },
      {
        id: "qualificacao",
        label: "Qualificação",
        color: "bg-sky-500/10 text-sky-700 border-sky-200",
      },
      {
        id: "viabilidade",
        label: "Viabilidade",
        color: "bg-indigo-500/10 text-indigo-700 border-indigo-200",
      },
      {
        id: "aguardando_documentos",
        label: "Aguardando Docs",
        color: "bg-orange-500/10 text-orange-700 border-orange-200",
      },
    ],
  },
  {
    label: "Fechamento",
    stages: [
      {
        id: "contrato_enviado",
        label: "Contrato Enviado",
        color: "bg-cyan-500/10 text-cyan-700 border-cyan-200",
      },
      {
        id: "contrato_assinado",
        label: "Contrato Assinado",
        color: "bg-teal-500/10 text-teal-700 border-teal-200",
      },
    ],
  },
  {
    label: "Administrativo",
    stages: [
      {
        id: "analise_juridica",
        label: "Análise Jurídica",
        color: "bg-purple-500/10 text-purple-700 border-purple-200",
      },
      {
        id: "requerimento_desenvolvimento",
        label: "Requerimento",
        color: "bg-violet-500/10 text-violet-700 border-violet-200",
      },
      {
        id: "protocolo_realizado",
        label: "Protocolo",
        color: "bg-fuchsia-500/10 text-fuchsia-700 border-fuchsia-200",
      },
      {
        id: "em_analise_inss",
        label: "Em Análise INSS",
        color: "bg-amber-500/10 text-amber-700 border-amber-200",
      },
      { id: "exigencia", label: "Exigência", color: "bg-red-500/10 text-red-600 border-red-200" },
      {
        id: "recurso_administrativo",
        label: "Recurso Adm.",
        color: "bg-rose-500/10 text-rose-700 border-rose-200",
      },
    ],
  },
  {
    label: "Resultado",
    stages: [
      {
        id: "concedido",
        label: "Concedido",
        color: "bg-emerald-500/10 text-emerald-700 border-emerald-200",
      },
      { id: "indeferido", label: "Indeferido", color: "bg-red-500/10 text-red-700 border-red-200" },
    ],
  },
  {
    label: "Judicial",
    stages: [
      {
        id: "judicial_inicial",
        label: "Inicial",
        color: "bg-slate-500/10 text-slate-700 border-slate-200",
      },
      {
        id: "aguardando_sentenca",
        label: "Aguardando Sentença",
        color: "bg-zinc-500/10 text-zinc-700 border-zinc-200",
      },
      {
        id: "judicial_recurso",
        label: "Recurso",
        color: "bg-stone-500/10 text-stone-700 border-stone-200",
      },
      {
        id: "cumprimento",
        label: "Cumprimento",
        color: "bg-lime-500/10 text-lime-700 border-lime-200",
      },
    ],
  },
  {
    label: "Pós-concessão",
    stages: [
      {
        id: "implantacao",
        label: "Implantação",
        color: "bg-green-500/10 text-green-700 border-green-200",
      },
      {
        id: "pagamento",
        label: "Pagamento",
        color: "bg-emerald-500/10 text-emerald-700 border-emerald-200",
      },
      {
        id: "honorarios",
        label: "Honorários",
        color: "bg-yellow-500/10 text-yellow-700 border-yellow-200",
      },
      {
        id: "arquivado",
        label: "Arquivado",
        color: "bg-gray-500/10 text-gray-600 border-gray-200",
      },
    ],
  },
] as const;

export const SM_ALL_STAGES = SM_PIPELINE_GROUPS.flatMap((g) => [...g.stages]);

export const SM_CHECKLIST_ITEMS = [
  { key: "procuracao", label: "Procuração", obrigatorio: true },
  { key: "contrato", label: "Contrato", obrigatorio: true },
  { key: "cnis", label: "CNIS", obrigatorio: true },
  { key: "ctps", label: "CTPS", obrigatorio: false },
  { key: "rg_cpf", label: "RG / CPF", obrigatorio: true },
  { key: "comprovante_residencia", label: "Comprovante de Residência", obrigatorio: false },
  { key: "certidao_nascimento", label: "Certidão de Nascimento", obrigatorio: false },
  { key: "gps", label: "GPS Complementar", obrigatorio: false },
  { key: "laudo_medico", label: "Laudo Médico", obrigatorio: false },
  { key: "cartao_pre_natal", label: "Cartão Pré-natal", obrigatorio: false },
] as const;
