-- =============================================
-- FASE 2.6 — Índices faltantes identificados na Auditoria Independente (PERF)
-- =============================================

CREATE INDEX idx_documentos_tipo ON public.documentos(tipo_documento);
CREATE INDEX idx_agenda_data_status ON public.agenda_eventos(data_inicio, status);
