-- =============================================
-- LIMPEZA DE TABELAS MORTAS
--
-- As migrations iniciais criaram um schema (leads / lead_documents /
-- lead_history e sm_clientes / sm_documentos / sm_historico) que foi
-- substituído por um modelo relacional mais correto (clientes +
-- casos_salario_maternidade + historico_operacional + faturamentos).
--
-- O código da aplicação confirma isso: src/hooks/use-leads.ts e
-- src/hooks/use-sm-clientes.ts estão marcados "@deprecated" e hoje leem
-- exclusivamente das tabelas novas — nada no frontend consulta mais
-- `leads` ou `sm_clientes` diretamente.
--
-- Em vez de fazer DROP TABLE (destrutivo e irreversível), esta migration
-- apenas RENOMEIA as tabelas com prefixo `deprecated_`. Isso:
--   1) Remove o risco de algum código esquecido continuar gravando nelas
--      silenciosamente;
--   2) Preserva qualquer dado histórico que já exista, para inspeção;
--   3) É reversível (basta um ALTER TABLE ... RENAME de volta).
--
-- AÇÃO MANUAL NECESSÁRIA ANTES DE APLICAR EM PRODUÇÃO:
-- Confirme que nenhum workflow do n8n grava diretamente nas tabelas
-- `leads` ou `sm_clientes` (via nome de tabela) antes de rodar esta
-- migration — se algum node do n8n usar esses nomes, ele passará a
-- falhar (relation does not exist) até ser atualizado para gravar em
-- `clientes` / `casos_salario_maternidade`.
-- =============================================

ALTER TABLE public.leads RENAME TO deprecated_leads;
ALTER TABLE public.lead_documents RENAME TO deprecated_lead_documents;
ALTER TABLE public.lead_history RENAME TO deprecated_lead_history;

ALTER TABLE public.sm_clientes RENAME TO deprecated_sm_clientes;
ALTER TABLE public.sm_documentos RENAME TO deprecated_sm_documentos;
ALTER TABLE public.sm_historico RENAME TO deprecated_sm_historico;

COMMENT ON TABLE public.deprecated_leads IS 'DEPRECATED (2026-07-18): substituída por public.clientes. Ver src/hooks/use-leads.ts. Confirmar ausência de uso externo (n8n) antes de excluir definitivamente.';
COMMENT ON TABLE public.deprecated_lead_documents IS 'DEPRECATED (2026-07-18): sem substituto direto ainda — módulo de documentos deve ser reconstruído sobre public.clientes.';
COMMENT ON TABLE public.deprecated_lead_history IS 'DEPRECATED (2026-07-18): substituída por public.historico_operacional.';
COMMENT ON TABLE public.deprecated_sm_clientes IS 'DEPRECATED (2026-07-18): substituída por public.casos_salario_maternidade + public.clientes. Ver src/hooks/use-sm-clientes.ts. Confirmar ausência de uso externo (n8n) antes de excluir definitivamente.';
COMMENT ON TABLE public.deprecated_sm_documentos IS 'DEPRECATED (2026-07-18): sem substituto direto ainda — módulo de documentos deve ser reconstruído sobre public.casos_salario_maternidade.';
COMMENT ON TABLE public.deprecated_sm_historico IS 'DEPRECATED (2026-07-18): substituída por public.historico_operacional.';
