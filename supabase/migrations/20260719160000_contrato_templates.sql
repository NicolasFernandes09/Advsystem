-- =============================================
-- FASE 2.4 — CONTRATOS: TEMPLATES DINÂMICOS E VERSIONAMENTO
-- =============================================

-- Versionamento por append: editar um modelo nunca faz UPDATE na cláusula
-- existente, sempre INSERT de uma nova linha com versao+1 e ativo=true,
-- desativando a versão anterior da mesma categoria. Isso preserva o
-- histórico completo de como cada modelo já foi (auditável via
-- audit_log, igual às demais tabelas) sem precisar de uma tabela de
-- histórico separada.
CREATE TABLE public.contrato_templates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  categoria TEXT NOT NULL,
  nome TEXT NOT NULL,
  corpo_clausulas TEXT NOT NULL,
  versao INTEGER NOT NULL DEFAULT 1,
  ativo BOOLEAN NOT NULL DEFAULT true,
  user_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.contrato_templates ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view contrato_templates"
  ON public.contrato_templates FOR SELECT TO authenticated USING (true);
CREATE POLICY "Staff can create contrato_templates"
  ON public.contrato_templates FOR INSERT TO authenticated WITH CHECK (true);
CREATE POLICY "Staff can update contrato_templates"
  ON public.contrato_templates FOR UPDATE TO authenticated USING (true);
CREATE POLICY "Only admins can delete contrato_templates"
  ON public.contrato_templates FOR DELETE TO authenticated
  USING (public.is_admin(auth.uid()));

-- Garantia real (não só de aplicação) de que só existe um modelo ativo por
-- categoria de cada vez — protege contra corrida entre duas edições
-- simultâneas do mesmo modelo.
CREATE UNIQUE INDEX idx_contrato_templates_categoria_ativo
  ON public.contrato_templates(categoria) WHERE ativo;

CREATE INDEX idx_contrato_templates_categoria_versao
  ON public.contrato_templates(categoria, versao DESC);

CREATE TRIGGER audit_contrato_templates
  AFTER INSERT OR UPDATE OR DELETE ON public.contrato_templates
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_fn();
