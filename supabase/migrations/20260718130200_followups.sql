-- =============================================
-- FASE 3 — FOLLOW-UP
-- =============================================

CREATE TYPE public.followup_tipo AS ENUM ('whatsapp', 'ligacao', 'email');
CREATE TYPE public.followup_status AS ENUM ('pendente', 'executado', 'cancelado');

CREATE TABLE public.followups (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  caso_id UUID REFERENCES public.casos_salario_maternidade(id) ON DELETE SET NULL,
  responsavel_id UUID REFERENCES public.colaboradores(id) ON DELETE SET NULL,
  tipo public.followup_tipo NOT NULL DEFAULT 'whatsapp',
  mensagem TEXT,
  status public.followup_status NOT NULL DEFAULT 'pendente',
  data_agendada TIMESTAMPTZ NOT NULL DEFAULT now(),
  executado_em TIMESTAMPTZ,
  user_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.followups ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view followups"
  ON public.followups FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff can create followups"
  ON public.followups FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Staff can update followups"
  ON public.followups FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Only admins can delete followups"
  ON public.followups FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

CREATE TRIGGER update_followups_updated_at
  BEFORE UPDATE ON public.followups
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_followups_cliente ON public.followups(cliente_id);
CREATE INDEX idx_followups_status ON public.followups(status);
CREATE INDEX idx_followups_data_agendada ON public.followups(data_agendada);
