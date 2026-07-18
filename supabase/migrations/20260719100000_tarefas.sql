-- =============================================
-- FASE 2.2 — TAREFAS (prioridade Alta em PLACEHOLDERS_REPORT.md)
-- =============================================

CREATE TYPE public.tarefa_prioridade AS ENUM ('baixa', 'media', 'alta', 'urgente');
CREATE TYPE public.tarefa_status AS ENUM ('pendente', 'em_andamento', 'concluida', 'cancelada');

CREATE TABLE public.tarefas (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  titulo TEXT NOT NULL,
  descricao TEXT,
  responsavel_id UUID REFERENCES public.colaboradores(id) ON DELETE SET NULL,
  cliente_id UUID REFERENCES public.clientes(id) ON DELETE CASCADE,
  caso_id UUID REFERENCES public.casos_salario_maternidade(id) ON DELETE CASCADE,
  prazo DATE,
  prioridade public.tarefa_prioridade NOT NULL DEFAULT 'media',
  status public.tarefa_status NOT NULL DEFAULT 'pendente',
  concluida_em TIMESTAMPTZ,
  user_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.tarefas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view tarefas"
  ON public.tarefas FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff can create tarefas"
  ON public.tarefas FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Staff can update tarefas"
  ON public.tarefas FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Only admins can delete tarefas"
  ON public.tarefas FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

CREATE TRIGGER update_tarefas_updated_at
  BEFORE UPDATE ON public.tarefas
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE TRIGGER audit_tarefas
  AFTER INSERT OR UPDATE OR DELETE ON public.tarefas
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_fn();

CREATE INDEX idx_tarefas_responsavel ON public.tarefas(responsavel_id);
CREATE INDEX idx_tarefas_status ON public.tarefas(status);
CREATE INDEX idx_tarefas_prazo ON public.tarefas(prazo);
CREATE INDEX idx_tarefas_cliente ON public.tarefas(cliente_id);
CREATE INDEX idx_tarefas_status_prazo ON public.tarefas(status, prazo);
