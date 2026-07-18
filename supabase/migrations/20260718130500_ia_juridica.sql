-- =============================================
-- FASE 7 — IA JURÍDICA (SOMENTE ARQUITETURA)
-- A análise gravada aqui hoje vem de um motor de regras determinístico
-- (ver src/services/ia-juridica/rule-based-analyzer.ts), não de uma LLM.
-- O campo `provider` identifica a origem para permitir plugar uma
-- implementação baseada em OpenAI no futuro sem mudar o schema.
-- =============================================

CREATE TYPE public.ia_resultado AS ENUM ('viavel', 'nao_viavel', 'inconclusivo');

CREATE TABLE public.ia_analises (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  caso_id UUID NOT NULL REFERENCES public.casos_salario_maternidade(id) ON DELETE CASCADE,
  entrada JSONB NOT NULL DEFAULT '{}',
  resultado public.ia_resultado,
  tese_sugerida TEXT,
  risco TEXT,
  complementacao_necessaria TEXT,
  provider TEXT NOT NULL DEFAULT 'rule_based',
  user_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.ia_analises ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view ia_analises"
  ON public.ia_analises FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff can create ia_analises"
  ON public.ia_analises FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Only admins can delete ia_analises"
  ON public.ia_analises FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

-- Sem política de UPDATE: cada nova análise é um snapshot imutável;
-- re-analisar cria uma nova linha em vez de sobrescrever a anterior.

CREATE INDEX idx_ia_analises_caso ON public.ia_analises(caso_id);
