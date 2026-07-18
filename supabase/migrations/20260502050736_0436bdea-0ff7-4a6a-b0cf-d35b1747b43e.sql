
-- SM Pipeline stages
CREATE TYPE public.sm_pipeline_stage AS ENUM (
  'lead_novo', 'qualificacao', 'viabilidade', 'aguardando_documentos',
  'contrato_enviado', 'contrato_assinado',
  'analise_juridica', 'requerimento_desenvolvimento', 'protocolo_realizado', 'em_analise_inss', 'exigencia', 'recurso_administrativo',
  'concedido', 'indeferido',
  'judicial_inicial', 'aguardando_sentenca', 'judicial_recurso', 'cumprimento',
  'implantacao', 'pagamento', 'honorarios', 'arquivado'
);

-- SM Clientes table
CREATE TABLE public.sm_clientes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,

  -- Dados pessoais
  nome TEXT NOT NULL,
  cpf TEXT,
  telefone TEXT,
  whatsapp TEXT,
  endereco TEXT,
  cidade TEXT,
  estado TEXT,
  email TEXT,

  -- Dados previdenciários
  categoria_segurada public.categoria_segurada,
  dpp DATE,
  data_parto DATE,
  qualidade_segurada TEXT,
  ultima_contribuicao DATE,
  contribuicao_direito TEXT,
  periodo_graca TEXT,
  gps_complementar TEXT,
  num_contribuicoes_validas INTEGER DEFAULT 0,

  -- Análise jurídica
  tese TEXT,
  viabilidade TEXT,
  risco TEXT,
  observacoes_juridicas TEXT,
  estrategia_administrativa TEXT,
  estrategia_judicial TEXT,

  -- Protocolo
  numero_protocolo TEXT,
  data_protocolo DATE,
  status_inss TEXT,
  exigencias TEXT,
  prazo_exigencia DATE,
  resultado_administrativo TEXT,

  -- Judicial
  processo_judicial TEXT,
  fase_judicial TEXT,
  sentenca TEXT,
  recurso_judicial TEXT,
  implantacao_judicial TEXT,
  rpv TEXT,

  -- Financeiro
  valor_honorarios NUMERIC(12,2) DEFAULT 0,
  valor_faturamento NUMERIC(12,2) DEFAULT 0,
  valor_pagamentos NUMERIC(12,2) DEFAULT 0,
  status_financeiro TEXT DEFAULT 'pendente',

  -- Comercial
  origem TEXT,
  campanha TEXT,
  responsavel TEXT,
  vendedora TEXT,

  -- Pipeline
  pipeline_stage public.sm_pipeline_stage DEFAULT 'lead_novo',
  pipeline_order INTEGER DEFAULT 0,
  prioridade public.lead_priority DEFAULT 'media',
  tags TEXT[] DEFAULT '{}',
  observacoes TEXT,

  data_entrada TIMESTAMPTZ NOT NULL DEFAULT now(),
  data_fechamento TIMESTAMPTZ,
  data_protocolo_ts TIMESTAMPTZ,
  data_faturamento TIMESTAMPTZ,
  data_concessao TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.sm_clientes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users can view sm_clientes" ON public.sm_clientes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth users can create sm_clientes" ON public.sm_clientes FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth users can update sm_clientes" ON public.sm_clientes FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth users can delete sm_clientes" ON public.sm_clientes FOR DELETE TO authenticated USING (true);

-- SM Documentos
CREATE TABLE public.sm_documentos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cliente_id UUID NOT NULL REFERENCES public.sm_clientes(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  tipo TEXT,
  url TEXT,
  status TEXT DEFAULT 'pendente',
  obrigatorio BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.sm_documentos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users manage sm_documentos" ON public.sm_documentos FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- SM Historico
CREATE TABLE public.sm_historico (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cliente_id UUID NOT NULL REFERENCES public.sm_clientes(id) ON DELETE CASCADE,
  user_id UUID,
  tipo TEXT NOT NULL,
  descricao TEXT NOT NULL,
  dados JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.sm_historico ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users manage sm_historico" ON public.sm_historico FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Updated_at trigger for sm_clientes
CREATE TRIGGER update_sm_clientes_updated_at
  BEFORE UPDATE ON public.sm_clientes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Indexes
CREATE INDEX idx_sm_clientes_pipeline ON public.sm_clientes(pipeline_stage);
CREATE INDEX idx_sm_clientes_responsavel ON public.sm_clientes(responsavel);
CREATE INDEX idx_sm_clientes_tese ON public.sm_clientes(tese);
CREATE INDEX idx_sm_historico_cliente ON public.sm_historico(cliente_id);
CREATE INDEX idx_sm_documentos_cliente ON public.sm_documentos(cliente_id);
