-- =============================================
-- FASE 6 — WHATSAPP (SOMENTE ARQUITETURA)
-- Nenhuma chamada real de API é feita a partir deste schema — a tabela
-- serve apenas de fila/registro para um serviço desacoplado (ver
-- src/services/whatsapp) que hoje só grava aqui ("fila") e não envia nada.
-- =============================================

CREATE TYPE public.mensagem_tipo AS ENUM ('whatsapp', 'sms', 'email');
CREATE TYPE public.mensagem_status AS ENUM ('fila', 'enviado', 'erro');

CREATE TABLE public.mensagens (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  tipo public.mensagem_tipo NOT NULL DEFAULT 'whatsapp',
  mensagem TEXT NOT NULL,
  status public.mensagem_status NOT NULL DEFAULT 'fila',
  erro_detalhe TEXT,
  enviado_em TIMESTAMPTZ,
  user_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.mensagens ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view mensagens"
  ON public.mensagens FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff can create mensagens"
  ON public.mensagens FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Staff can update mensagens"
  ON public.mensagens FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Only admins can delete mensagens"
  ON public.mensagens FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

CREATE INDEX idx_mensagens_cliente ON public.mensagens(cliente_id);
CREATE INDEX idx_mensagens_status ON public.mensagens(status);
