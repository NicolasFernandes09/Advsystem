-- =============================================
-- FASE 1 — MÓDULO DE DOCUMENTOS
-- =============================================

CREATE TYPE public.documento_status AS ENUM ('pendente', 'recebido', 'rejeitado', 'aprovado');

CREATE TABLE public.documentos (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  caso_id UUID REFERENCES public.casos_salario_maternidade(id) ON DELETE SET NULL,
  nome TEXT NOT NULL,
  tipo_documento TEXT,
  arquivo_url TEXT,
  status public.documento_status NOT NULL DEFAULT 'pendente',
  observacao TEXT,
  user_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.documentos ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view documentos"
  ON public.documentos FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff can create documentos"
  ON public.documentos FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Staff can update documentos"
  ON public.documentos FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Only admins can delete documentos"
  ON public.documentos FOR DELETE TO authenticated USING (public.is_admin(auth.uid()));

CREATE TRIGGER update_documentos_updated_at
  BEFORE UPDATE ON public.documentos
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX idx_documentos_cliente ON public.documentos(cliente_id);
CREATE INDEX idx_documentos_caso ON public.documentos(caso_id);
CREATE INDEX idx_documentos_status ON public.documentos(status);

-- ---------------------------------------------
-- Storage bucket para os arquivos (privado — acesso via signed URL)
-- ---------------------------------------------
INSERT INTO storage.buckets (id, name, public)
VALUES ('documentos', 'documentos', false)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Staff can view documento files"
  ON storage.objects FOR SELECT TO authenticated USING (bucket_id = 'documentos');
CREATE POLICY "Staff can upload documento files"
  ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'documentos');
CREATE POLICY "Staff can update documento files"
  ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'documentos');
CREATE POLICY "Only admins can delete documento files"
  ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'documentos' AND public.is_admin(auth.uid()));
