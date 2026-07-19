-- =============================================
-- FASE 2.7 — AUDITORIA DE PERMISSÕES E LOGIN
-- =============================================

-- audit_trigger_fn() já existe (20260718130700_audit_log.sql) e está
-- documentado como "estender é só repetir o CREATE TRIGGER". user_roles e
-- profiles nunca foram cobertos — são exatamente as tabelas que registram
-- quem ganhou/perdeu papel e quem foi bloqueado/desbloqueado, então é a
-- lacuna mais relevante para uma auditoria de permissões.
CREATE TRIGGER audit_user_roles
  AFTER INSERT OR UPDATE OR DELETE ON public.user_roles
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_fn();

CREATE TRIGGER audit_profiles
  AFTER INSERT OR UPDATE OR DELETE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_fn();

-- Auditoria de login: Supabase Auth não expõe um hook server-side sem Edge
-- Functions (fora do escopo desta rodada — exige deploy próprio). O
-- registro é feito client-side no próprio evento onAuthStateChange
-- (src/hooks/use-auth.tsx), o que é suficiente para detectar padrões
-- (logins fora de horário, IPs/user agents incomuns via revisão manual),
-- mas não é à prova de um client malicioso que simplesmente não chame a
-- função de log — não substitui os logs nativos do Supabase Auth.
CREATE TABLE public.login_audit (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  evento TEXT NOT NULL CHECK (evento IN ('signed_in', 'signed_out')),
  user_agent TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.login_audit ENABLE ROW LEVEL SECURITY;

-- Cada usuário só registra o próprio evento — nunca em nome de outro.
CREATE POLICY "Users can log their own auth events"
  ON public.login_audit FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid());

-- Histórico de login é mais sensível que o audit_log de negócio
-- (revela quando cada pessoa acessou o sistema), então fica restrito a
-- admin — diferente da política "true" do audit_log.
CREATE POLICY "Admins can view login_audit"
  ON public.login_audit FOR SELECT TO authenticated
  USING (public.is_admin(auth.uid()));

CREATE INDEX idx_login_audit_user_created ON public.login_audit(user_id, created_at DESC);
CREATE INDEX idx_login_audit_created_at ON public.login_audit(created_at);
