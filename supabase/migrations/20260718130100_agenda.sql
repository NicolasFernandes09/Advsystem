-- =============================================
-- FASE 2 — AGENDA OPERACIONAL
-- =============================================

CREATE TYPE public.agenda_tipo AS ENUM (
  'atendimento', 'protocolo', 'audiencia', 'prazo', 'retorno', 'cobranca'
);
CREATE TYPE public.agenda_status AS ENUM ('agendado', 'concluido', 'cancelado');

CREATE TABLE public.agenda_eventos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  titulo TEXT NOT NULL,
  descricao TEXT,
  responsavel_id UUID REFERENCES public.colaboradores(id) ON DELETE SET NULL,
  cliente_id UUID REFERENCES public.clientes(id) ON DELETE CASCADE,
  caso_id UUID REFERENCES public.casos_salario_maternidade(id) ON DELETE SET NULL,
  data_inicio TIMESTAMPTZ NOT NULL,
  data_fim TIMESTAMPTZ,
  tipo public.agenda_tipo NOT NULL DEFAULT 'atendimento',
  status public.agenda_status NOT NULL DEFAULT 'agendado',
  user_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.agenda_eventos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view agenda_eventos"
  ON public.agenda_eventos FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff can create agenda_eventos"
  ON public.agenda_eventos FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Staff can update agenda_eventos"
  ON public.agenda_eventos FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Only admins can delete agenda_eventos"
  ON public.agenda_eventos FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

CREATE TRIGGER update_agenda_eventos_updated_at
  BEFORE UPDATE ON public.agenda_eventos
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_agenda_data_inicio ON public.agenda_eventos(data_inicio);
CREATE INDEX idx_agenda_responsavel ON public.agenda_eventos(responsavel_id);
CREATE INDEX idx_agenda_cliente ON public.agenda_eventos(cliente_id);
CREATE INDEX idx_agenda_status ON public.agenda_eventos(status);
