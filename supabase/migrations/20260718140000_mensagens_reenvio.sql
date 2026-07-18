-- =============================================
-- ETAPA 7 — Evolução da arquitetura de mensagens (reenvio/tratamento de erro)
-- Continua sem nenhuma chamada real de API de envio (decisão confirmada:
-- sem credenciais de provedor). Isto só melhora a fila em si: contagem de
-- tentativas e timestamp da última tentativa, para dar suporte a uma tela
-- de reenvio manual.
-- =============================================

ALTER TABLE public.mensagens
  ADD COLUMN tentativas INTEGER NOT NULL DEFAULT 0,
  ADD COLUMN ultima_tentativa_em TIMESTAMPTZ;

CREATE INDEX idx_mensagens_cliente_status ON public.mensagens(cliente_id, status);
