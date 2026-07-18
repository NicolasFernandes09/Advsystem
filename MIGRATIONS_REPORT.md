# Relatório — Auditoria de Migrations (Etapa 4)

## Inventário
**14 arquivos**, `20260502045844` a `20260718130700`, cronologicamente ordenados, sem timestamps duplicados ou fora de ordem.

| # | Arquivo | O que faz |
|---|---|---|
| 1 | `20260502045844_*.sql` | Schema original `leads`/`lead_documents`/`lead_history` (legado) |
| 2 | `20260502050736_*.sql` | Schema original `sm_clientes`/`sm_documentos`/`sm_historico` (legado) |
| 3 | `20260502053307_*.sql` | Schema atual `clientes`/`casos_salario_maternidade`/`historico_operacional`/`faturamentos`/`colaboradores` |
| 4 | `20260718120000_rbac_foundation.sql` | `app_role`, `user_roles`, `profiles`, `has_role()`/`is_admin()`, trigger de signup |
| 5 | `20260718120100_harden_rls_policies.sql` | Substitui políticas `USING(true)` por regras baseadas em papel |
| 6 | `20260718120200_deprecate_legacy_tables.sql` | Renomeia (1) e (2) para `deprecated_*` |
| 7-13 | `20260718130000` a `130600` | Fases 1-4, 6, 7, 10 (documentos, agenda, followups, contratos, mensagens, ia_analises, campos advbox) |
| 14 | `20260718130700_audit_log.sql` | Log de auditoria genérico + triggers |

## Conflitos — nenhum encontrado
- **Nomes de política duplicados:** verificado com `grep` em todas as 14 migrations — zero duplicatas. `harden_rls_policies` faz `DROP POLICY IF EXISTS` antes de recriar, então reaplicar não quebra mesmo que a política antiga não exista mais.
- **Enums duplicados:** cada `CREATE TYPE` tem nome único; nenhum reaproveita um nome já usado.
- **Statements destrutivos:** o único `DROP` em todo o histórico é `DROP POLICY IF EXISTS` (idempotente, seguro). **Nenhum `DROP TABLE` ou `DROP COLUMN`** existe em nenhuma migration.

## Duplicações (por design, não por erro)
- Migrations 1-2 (`leads`, `sm_clientes`) duplicam conceitualmente o schema 3 (`clientes`, `casos_salario_maternidade`) — isso é o achado original da primeira auditoria, já tratado pela migration 6 (rename, não drop). Continua não sendo um "conflito" porque as tabelas renomeadas não são mais referenciadas por nenhum código.

## Tabelas mortas
`deprecated_leads`, `deprecated_lead_documents`, `deprecated_lead_history`, `deprecated_sm_clientes`, `deprecated_sm_documentos`, `deprecated_sm_historico` — confirmado por `grep` que **nenhum arquivo em `src/` referencia esses nomes** (nem os antigos `leads`/`sm_clientes`, já que o rename já reflete a intenção). Seguem no banco só para preservar dado histórico até alguém confirmar que podem ser apagadas de vez.

## Migrations inválidas
Nenhuma. Todas as 14 são SQL sintaticamente válido (revisão manual linha a linha, já que não há como rodar `supabase db push` contra um banco de teste neste ambiente — ver abaixo).

## Índices e integridade referencial
**30 índices**, cobrindo toda FK usada em filtro de UI (`cliente_id`, `caso_sm_id`/`caso_id`, `pipeline_stage`, `status`, `advbox_cliente_id`, `advbox_task_id`) e as duas colunas do audit_log (`tabela, registro_id`). As FKs de `deprecated_lead_documents`/`deprecated_lead_history`/`deprecated_sm_documentos`/`deprecated_sm_historico` para suas respectivas tabelas-pai sobrevivem ao rename (Postgres rastreia FK por OID interno, não por nome) — confirmado lendo o SQL, não testável sem banco real.

## Preparar ambiente para `supabase db push`

Não tenho as credenciais da sua conta Supabase (nem tentei obter) — mantendo a mesma política das rodadas anteriores, as migrations continuam **não aplicadas** ao projeto remoto `nmnvxasazarqzuosajym`. O Supabase CLI está disponível via `npx` (testado: `npx supabase --version` → `2.109.1`, sem instalação prévia necessária). Passos para você aplicar quando decidir:

```bash
# 1. Login (abre o navegador para autenticar na sua conta Supabase)
npx supabase login

# 2. Linkar este repositório ao projeto remoto
npx supabase link --project-ref nmnvxasazarqzuosajym

# 3. Ver o diff antes de aplicar (dry-run, não altera nada)
npx supabase db push --dry-run

# 4. Aplicar de verdade
npx supabase db push
```

**Sem perda de dados:** confirmado que nenhuma migration faz `DROP TABLE`/`DROP COLUMN`/`TRUNCATE`. A única operação "destrutiva" é o `ALTER TABLE ... RENAME` das 6 tabelas legadas — dado existente nelas é preservado, só muda de nome. **Ressalva já registrada nas rodadas anteriores e que continua válida:** confirme com quem administra os workflows do n8n que nenhum deles escreve nas tabelas `leads`/`sm_clientes` pelo nome antigo antes de aplicar a migration 6, ou esses workflows passarão a falhar (relation does not exist).

## Recomendação
Aplicar em ambiente de homologação primeiro (`supabase link` para um projeto de staging, se existir, ou branch de banco do Supabase) antes de produção — não decidido aqui porque não sei se você tem um ambiente de staging configurado.
