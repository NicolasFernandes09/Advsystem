-- =============================================
-- FASE 10 — PREPARAÇÃO ADVBOX
-- Apenas colunas aditivas (nullable) — nada aqui altera o comportamento
-- da sincronização atual feita pelo n8n em public.clientes /
-- public.casos_salario_maternidade. advbox_cliente_id (já existente em
-- public.clientes) continua sendo a chave de correlação usada pelo n8n.
-- =============================================

ALTER TABLE public.casos_salario_maternidade
  ADD COLUMN advbox_task_id TEXT,
  ADD COLUMN advbox_stage_id TEXT,
  ADD COLUMN advbox_step_id TEXT;

CREATE INDEX idx_casos_sm_advbox_task ON public.casos_salario_maternidade(advbox_task_id);

-- A coluna advbox_cliente_id já existe desde a migration inicial de
-- `clientes`, mas nunca tinha índice — toda sincronização faz lookup por
-- ela (upsert do n8n), então isso é uma correção de performance direta.
CREATE INDEX IF NOT EXISTS idx_clientes_advbox_id ON public.clientes(advbox_cliente_id);
