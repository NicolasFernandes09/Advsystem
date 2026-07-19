-- =============================================
-- FASE 2.3 — AGENDA AVANÇADA: RECORRÊNCIA E LEMBRETE
-- =============================================

-- recorrencia_id agrupa as ocorrências geradas por um mesmo evento
-- recorrente (materializadas como linhas normais no INSERT, não como uma
-- regra RRULE reprocessada depois — cada ocorrência é editável/cancelável
-- independentemente, igual ao Google Calendar quando você desvincula uma
-- ocorrência da série).
ALTER TABLE public.agenda_eventos
  ADD COLUMN recorrencia_id UUID,
  ADD COLUMN lembrete_minutos_antes INTEGER;

-- lembrete_minutos_antes é usado só para destacar visualmente o evento na
-- UI quando o horário está próximo (ver agenda-manager.tsx) — o sistema não
-- tem nenhum canal de envio real (push/e-mail/SMS) ativo, então isto é um
-- lembrete visual dentro do app, não uma notificação enviada.

CREATE INDEX idx_agenda_eventos_recorrencia ON public.agenda_eventos(recorrencia_id)
  WHERE recorrencia_id IS NOT NULL;
