
-- =============================================
-- TABELA: clientes (cadastro central de pessoas)
-- =============================================
CREATE TABLE public.clientes (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  advbox_cliente_id TEXT,
  nome TEXT NOT NULL,
  cpf TEXT,
  telefone TEXT,
  whatsapp TEXT,
  email TEXT,
  endereco TEXT,
  cidade TEXT,
  estado TEXT,
  origem TEXT,
  campanha TEXT,
  responsavel TEXT,
  temperatura TEXT DEFAULT 'frio',
  pipeline_stage TEXT DEFAULT 'lead_novo',
  pipeline_order INTEGER DEFAULT 0,
  prioridade TEXT DEFAULT 'media',
  score INTEGER DEFAULT 0,
  chance_fechamento INTEGER DEFAULT 0,
  cpl NUMERIC,
  tags TEXT[] DEFAULT '{}',
  observacoes TEXT,
  data_entrada TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.clientes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users can view clientes" ON public.clientes FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth users can create clientes" ON public.clientes FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth users can update clientes" ON public.clientes FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth users can delete clientes" ON public.clientes FOR DELETE TO authenticated USING (true);

CREATE TRIGGER update_clientes_updated_at BEFORE UPDATE ON public.clientes
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================
-- TABELA: casos_salario_maternidade
-- =============================================
CREATE TABLE public.casos_salario_maternidade (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  user_id UUID NOT NULL,
  categoria_segurada TEXT,
  dpp DATE,
  data_parto DATE,
  qualidade_segurada TEXT,
  ultima_contribuicao DATE,
  contribuicao_direito TEXT,
  periodo_graca TEXT,
  gps_complementar TEXT,
  num_contribuicoes_validas INTEGER DEFAULT 0,
  tese TEXT,
  viabilidade TEXT,
  risco TEXT,
  observacoes_juridicas TEXT,
  estrategia_administrativa TEXT,
  estrategia_judicial TEXT,
  numero_protocolo TEXT,
  data_protocolo DATE,
  status_inss TEXT,
  exigencias TEXT,
  prazo_exigencia DATE,
  resultado_administrativo TEXT,
  processo_judicial TEXT,
  fase_judicial TEXT,
  sentenca TEXT,
  recurso_judicial TEXT,
  implantacao_judicial TEXT,
  rpv TEXT,
  pipeline_stage TEXT DEFAULT 'lead_novo',
  pipeline_order INTEGER DEFAULT 0,
  prioridade TEXT DEFAULT 'media',
  vendedora TEXT,
  responsavel TEXT,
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

ALTER TABLE public.casos_salario_maternidade ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users can view casos_sm" ON public.casos_salario_maternidade FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth users can create casos_sm" ON public.casos_salario_maternidade FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth users can update casos_sm" ON public.casos_salario_maternidade FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth users can delete casos_sm" ON public.casos_salario_maternidade FOR DELETE TO authenticated USING (true);

CREATE TRIGGER update_casos_sm_updated_at BEFORE UPDATE ON public.casos_salario_maternidade
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================
-- TABELA: historico_operacional (timeline unificada)
-- =============================================
CREATE TABLE public.historico_operacional (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  caso_sm_id UUID REFERENCES public.casos_salario_maternidade(id) ON DELETE SET NULL,
  user_id UUID,
  tipo TEXT NOT NULL,
  descricao TEXT NOT NULL,
  dados JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.historico_operacional ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users manage historico" ON public.historico_operacional FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- =============================================
-- TABELA: faturamentos (visão financeira)
-- =============================================
CREATE TABLE public.faturamentos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  caso_sm_id UUID REFERENCES public.casos_salario_maternidade(id) ON DELETE SET NULL,
  user_id UUID,
  tipo TEXT NOT NULL DEFAULT 'honorario',
  descricao TEXT,
  valor NUMERIC NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'pendente',
  data_vencimento DATE,
  data_pagamento DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.faturamentos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users can view faturamentos" ON public.faturamentos FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth users can create faturamentos" ON public.faturamentos FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth users can update faturamentos" ON public.faturamentos FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth users can delete faturamentos" ON public.faturamentos FOR DELETE TO authenticated USING (true);

CREATE TRIGGER update_faturamentos_updated_at BEFORE UPDATE ON public.faturamentos
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

-- =============================================
-- TABELA: colaboradores (equipe do escritório)
-- =============================================
CREATE TABLE public.colaboradores (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID,
  nome TEXT NOT NULL,
  email TEXT,
  telefone TEXT,
  cargo TEXT,
  departamento TEXT,
  data_admissao DATE,
  ativo BOOLEAN DEFAULT true,
  comissao_percentual NUMERIC DEFAULT 0,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.colaboradores ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Auth users can view colaboradores" ON public.colaboradores FOR SELECT TO authenticated USING (true);
CREATE POLICY "Auth users can create colaboradores" ON public.colaboradores FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Auth users can update colaboradores" ON public.colaboradores FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Auth users can delete colaboradores" ON public.colaboradores FOR DELETE TO authenticated USING (true);

CREATE TRIGGER update_colaboradores_updated_at BEFORE UPDATE ON public.colaboradores
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
