
-- Pipeline stages enum
CREATE TYPE public.pipeline_stage AS ENUM (
  'lead_novo',
  'em_atendimento',
  'qualificado',
  'aguardando_documentos',
  'analise_juridica',
  'contrato_enviado',
  'contrato_assinado',
  'nao_fechou',
  'followup',
  'nao_qualificado'
);

-- Lead priority
CREATE TYPE public.lead_priority AS ENUM ('baixa', 'media', 'alta', 'urgente');

-- Lead temperature
CREATE TYPE public.lead_temperature AS ENUM ('frio', 'morno', 'quente');

-- Categoria segurada
CREATE TYPE public.categoria_segurada AS ENUM (
  'clt', 'mei', 'facultativa', 'desempregada', 'rural', 'individual'
);

-- Leads table
CREATE TABLE public.leads (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,

  -- Dados pessoais
  nome TEXT NOT NULL,
  cpf TEXT,
  telefone TEXT,
  whatsapp TEXT,
  email TEXT,
  endereco TEXT,
  cidade TEXT,
  estado TEXT,

  -- Dados previdenciários
  categoria_segurada public.categoria_segurada,
  dpp DATE,
  data_parto DATE,
  contribuicao_direito TEXT,

  -- Qualificação jurídica
  tese TEXT,
  viabilidade TEXT,
  risco TEXT,
  observacoes_juridicas TEXT,
  necessidade_complementacao TEXT,
  gps TEXT,
  pendencias_juridicas TEXT,

  -- Comercial
  origem TEXT,
  campanha TEXT,
  cpl NUMERIC(10,2),
  responsavel TEXT,
  chance_fechamento INTEGER DEFAULT 0,
  score INTEGER DEFAULT 0,
  temperatura public.lead_temperature DEFAULT 'frio',

  -- Pipeline
  pipeline_stage public.pipeline_stage DEFAULT 'lead_novo',
  pipeline_order INTEGER DEFAULT 0,
  prioridade public.lead_priority DEFAULT 'media',
  tags TEXT[] DEFAULT '{}',
  observacoes TEXT,

  -- Timestamps
  data_entrada TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view leads"
  ON public.leads FOR SELECT TO authenticated USING (true);
CREATE POLICY "Authenticated users can create leads"
  ON public.leads FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Authenticated users can update leads"
  ON public.leads FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Authenticated users can delete leads"
  ON public.leads FOR DELETE TO authenticated USING (true);

-- Lead documents
CREATE TABLE public.lead_documents (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  nome TEXT NOT NULL,
  tipo TEXT,
  url TEXT,
  status TEXT DEFAULT 'pendente',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.lead_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can manage lead_documents"
  ON public.lead_documents FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Lead history / timeline
CREATE TABLE public.lead_history (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_id UUID NOT NULL REFERENCES public.leads(id) ON DELETE CASCADE,
  user_id UUID,
  tipo TEXT NOT NULL,
  descricao TEXT NOT NULL,
  dados JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.lead_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can manage lead_history"
  ON public.lead_history FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Updated_at trigger
CREATE OR REPLACE FUNCTION public.update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SET search_path = public;

CREATE TRIGGER update_leads_updated_at
  BEFORE UPDATE ON public.leads
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- Indexes
CREATE INDEX idx_leads_pipeline_stage ON public.leads(pipeline_stage);
CREATE INDEX idx_leads_responsavel ON public.leads(responsavel);
CREATE INDEX idx_leads_data_entrada ON public.leads(data_entrada);
CREATE INDEX idx_lead_history_lead_id ON public.lead_history(lead_id);
CREATE INDEX idx_lead_documents_lead_id ON public.lead_documents(lead_id);
