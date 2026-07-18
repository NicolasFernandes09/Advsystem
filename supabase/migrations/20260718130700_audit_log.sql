-- =============================================
-- FASE 9 — LOG DE AUDITORIA GENÉRICO
-- historico_operacional já registra a timeline "de negócio" (mudança de
-- etapa, observação etc). Isto aqui é complementar: um log técnico
-- imutável de before/after em nível de linha, para qualquer tabela,
-- independente de ter ou não cliente_id.
-- =============================================

CREATE TABLE public.audit_log (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  tabela TEXT NOT NULL,
  registro_id UUID NOT NULL,
  acao TEXT NOT NULL,
  dados_antigos JSONB,
  dados_novos JSONB,
  user_id UUID,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view audit_log"
  ON public.audit_log FOR SELECT TO authenticated USING (true);

-- Propositalmente sem política de INSERT/UPDATE/DELETE para `authenticated`:
-- só a função SECURITY DEFINER do trigger grava, e o log nunca é editável
-- ou removível por ninguém (nem admin) — correções viram uma nova entrada.

CREATE INDEX idx_audit_log_tabela_registro ON public.audit_log(tabela, registro_id);
CREATE INDEX idx_audit_log_created_at ON public.audit_log(created_at);

CREATE OR REPLACE FUNCTION public.audit_trigger_fn()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.audit_log (tabela, registro_id, acao, dados_antigos, dados_novos, user_id)
  VALUES (
    TG_TABLE_NAME,
    COALESCE(NEW.id, OLD.id),
    TG_OP,
    CASE WHEN TG_OP IN ('UPDATE', 'DELETE') THEN to_jsonb(OLD) ELSE NULL END,
    CASE WHEN TG_OP IN ('INSERT', 'UPDATE') THEN to_jsonb(NEW) ELSE NULL END,
    auth.uid()
  );
  RETURN COALESCE(NEW, OLD);
END;
$$;

-- Escopo inicial: as tabelas mais sensíveis (dados pessoais/financeiros do
-- caso) e os módulos novos desta rodada. Estender para as demais tabelas
-- é só repetir o CREATE TRIGGER abaixo — não requer mudança na função.
CREATE TRIGGER audit_clientes
  AFTER INSERT OR UPDATE OR DELETE ON public.clientes
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_fn();

CREATE TRIGGER audit_casos_sm
  AFTER INSERT OR UPDATE OR DELETE ON public.casos_salario_maternidade
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_fn();

CREATE TRIGGER audit_faturamentos
  AFTER INSERT OR UPDATE OR DELETE ON public.faturamentos
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_fn();

CREATE TRIGGER audit_documentos
  AFTER INSERT OR UPDATE OR DELETE ON public.documentos
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_fn();

CREATE TRIGGER audit_contratos
  AFTER INSERT OR UPDATE OR DELETE ON public.contratos
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_fn();

CREATE TRIGGER audit_agenda_eventos
  AFTER INSERT OR UPDATE OR DELETE ON public.agenda_eventos
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_fn();

CREATE TRIGGER audit_followups
  AFTER INSERT OR UPDATE OR DELETE ON public.followups
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_fn();
