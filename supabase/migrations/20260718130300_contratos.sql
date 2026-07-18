-- =============================================
-- FASE 4 — CONTRATOS
-- =============================================

CREATE TYPE public.contrato_status AS ENUM ('rascunho', 'enviado', 'assinado');

CREATE TABLE public.contratos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  caso_id UUID REFERENCES public.casos_salario_maternidade(id) ON DELETE SET NULL,
  tipo_contrato TEXT NOT NULL DEFAULT 'honorarios',
  arquivo_pdf TEXT,
  status public.contrato_status NOT NULL DEFAULT 'rascunho',
  data_envio TIMESTAMPTZ,
  data_assinatura TIMESTAMPTZ,
  user_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.contratos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view contratos"
  ON public.contratos FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff can create contratos"
  ON public.contratos FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Staff can update contratos"
  ON public.contratos FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Only admins can delete contratos"
  ON public.contratos FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

CREATE TRIGGER update_contratos_updated_at
  BEFORE UPDATE ON public.contratos
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_contratos_cliente ON public.contratos(cliente_id);
CREATE INDEX idx_contratos_status ON public.contratos(status);

-- ---------------------------------------------
-- Storage bucket para os PDFs de contrato (privado)
-- ---------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('contratos', 'contratos', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Staff can view contrato files"
  ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'contratos');
CREATE POLICY "Staff can upload contrato files"
  ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'contratos');
CREATE POLICY "Staff can update contrato files"
  ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'contratos');
CREATE POLICY "Only admins can delete contrato files"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'contratos' AND public.is_admin(auth.uid()));
