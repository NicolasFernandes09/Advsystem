# Migration Runbook

**Nenhuma migration foi aplicada por este agente.** Este documento é só o roteiro para o proprietário do projeto executar manualmente contra o Supabase (`nmnvxasazarqzuosajym`, ver `supabase/config.toml`). 22 arquivos em `supabase/migrations/`, aplicados por `supabase db push` na ordem alfabética do nome do arquivo — o prefixo `YYYYMMDDHHmmss` já garante essa ordem, não precisa reordenar nada manualmente.

## Pré-requisitos antes de rodar qualquer coisa

1. Supabase CLI instalado e logado (`supabase login`), projeto linkado (`supabase link --project-ref nmnvxasazarqzuosajym`).
2. **Backup**: se o projeto já tem dado real de produção, rodar `supabase db dump -f backup-pre-migrations.sql --db-url <connection-string>` antes de qualquer coisa. Se for a primeira aplicação num banco vazio, este passo não é necessário.
3. **Recomendado**: testar a sequência inteira num projeto Supabase separado de staging, ou local via `supabase start` + `supabase db reset`, antes de tocar no projeto real. Não existe staging configurado neste repositório hoje (ver `DEPLOY.md`).
4. Rodar `supabase db push --dry-run` (se a versão da CLI suportar) para ver o diff antes de aplicar de verdade.

## Ordem e o que cada uma faz

| # | Arquivo | O que faz | Reversível? |
|---|---|---|---|
| 1 | `20260502045844_...` | Enum `pipeline_stage` (CRM comercial) | Não trivialmente (enum com valores em uso) |
| 2 | `20260502050736_...` | Enum `sm_pipeline_stage` (Salário-Maternidade) | Idem |
| 3 | `20260502053307_...` | Tabelas legadas iniciais (`leads`, `sm_clientes` etc. — depois renomeadas para `deprecated_*` na migration 6) | Sim, tabela vazia até então |
| 4 | `20260718120000_rbac_foundation` | `app_role`, `user_roles`, `has_role()`, `is_admin()`, `profiles`, trigger `handle_new_user()` (bootstrap do 1º admin) | **Não** — remover isso depois de haver usuário real quebra login de todo mundo |
| 5 | `20260718120100_harden_rls_policies` | Substitui policies abertas (`USING (true)` para tudo) por policies reais por papel | Sim, mas volta a abrir tudo — não faça isso |
| 6 | `20260718120200_deprecate_legacy_tables` | Renomeia `leads`/`sm_clientes`/etc. para `deprecated_*` (não destrutivo, preserva FK por OID) | Sim, é só rename |
| 7 | `20260718130000_documentos` | Tabela `documentos` + bucket de Storage `documentos` | Sim |
| 8 | `20260718130100_agenda` | Tabela `agenda_eventos` | Sim |
| 9 | `20260718130200_followups` | Tabela `followups` | Sim |
| 10 | `20260718130300_contratos` | Tabela `contratos` + bucket de Storage `contratos` | Sim |
| 11 | `20260718130400_mensagens_whatsapp` | Tabela `mensagens` (fila, sem envio real) | Sim |
| 12 | `20260718130500_ia_juridica` | Tabela `ia_analises` | Sim |
| 13 | `20260718130600_advbox_fields` | Colunas aditivas nullable em `clientes`/`casos_salario_maternidade` para IDs do Advbox | Sim |
| 14 | `20260718130700_audit_log` | Tabela `audit_log` + `audit_trigger_fn()` + triggers em 7 tabelas | Sim, mas perde histórico já gravado se remover depois |
| 15 | `20260718140000_mensagens_reenvio` | Colunas de retry em `mensagens` | Sim |
| 16 | `20260719090000_fix_profiles_redundant_policy` | Remove 1 policy redundante em `profiles` | N/A (é uma remoção) |
| 17 | `20260719100000_tarefas` | Tabela `tarefas` | Sim |
| 18 | `20260719110000_advbox_cliente_id_unique` | **Autodiagnóstica** — ver seção de riscos abaixo | Sim (`DROP INDEX`) |
| 19 | `20260719120000_missing_indexes` | 2 índices | Sim (`DROP INDEX`) |
| 20 | `20260719140000_auditoria_permissoes_login` | Triggers de auditoria em `user_roles`/`profiles` + tabela `login_audit` | Sim |
| 21 | `20260719150000_agenda_recorrencia_lembrete` | Colunas `recorrencia_id`/`lembrete_minutos_antes` em `agenda_eventos` | Sim (`DROP COLUMN`) |
| 22 | `20260719160000_contrato_templates` | Tabela `contrato_templates` | Sim |

## Migrations que exigem atenção especial

### #18 — `advbox_cliente_id_unique` (a única que pode falhar de propósito)

Este arquivo **não assume** que `clientes.advbox_cliente_id` está livre de duplicata — ele conta duplicatas reais primeiro:

- Se não houver nenhuma: cria o índice único e remove o índice não-único antigo. Sucesso silencioso.
- Se houver: a migration **aborta com `RAISE EXCEPTION`**, imprimindo a query exata para achar as duplicatas. Isso é o comportamento correto, não um bug — **não pule esta migration nem comente o `RAISE EXCEPTION` para forçar a aplicação**; em vez disso, rode o diagnóstico que ela imprime, decida manualmente qual registro é o "canônico" para cada `advbox_cliente_id` duplicado, migre `faturamentos`/`historico_operacional`/`casos_salario_maternidade` dos duplicados para o canônico, delete os duplicados, e só então rode a migration de novo.

### #4 — `rbac_foundation` (bootstrap do primeiro admin)

O trigger `handle_new_user()` criado aqui promove **automaticamente a primeira conta que existir em `auth.users`** a `admin`, se a tabela `user_roles` estiver vazia no momento. Isso significa que a ordem de operações depois de aplicar as migrations importa:

1. Aplique todas as 22 migrations primeiro.
2. **Só depois** crie a primeira conta (via painel do Supabase — Authentication → Users → Add User/Invite, já que o cadastro público foi fechado na Fase 6). Essa primeira conta vira admin automaticamente.
3. Qualquer conta criada depois (via convite em `/config-usuarios`) **não** vira admin automaticamente — precisa ser promovida manualmente pelo primeiro admin.

Se por engano uma segunda conta for criada antes da primeira, os dois usuários não terão papel nenhum até alguém rodar `INSERT INTO user_roles (user_id, role) VALUES ('<uuid>', 'admin')` diretamente no SQL Editor do Supabase — é o único jeito de sair desse estado sem re-rodar migrations.

### #17 — `tarefas`, #21 — `agenda_recorrencia_lembrete`, #22 — `contrato_templates`

Todas aditivas (novas tabelas ou novas colunas nullable), sem risco de quebrar dado existente. Podem ser aplicadas com o sistema já em produção sem downtime.

## Rollback

Nenhuma das 22 migrations tem um par "down" escrito — é assim desde o início do projeto, não uma lacuna desta rodada. Reverter significa escrever uma **nova** migration que desfaz o efeito (nunca editar/apagar um arquivo já aplicado). Para a maioria (tabelas/colunas/índices aditivos), isso é um `DROP TABLE`/`DROP COLUMN`/`DROP INDEX` direto. As exceções que não têm rollback seguro estão marcadas "Não" na tabela acima — nesses casos, a única forma de reverter de verdade é restaurar o backup de antes de aplicar.

## Depois de aplicar tudo

1. Rodar o smoke test funcional descrito em `DEPLOY.md`/`CHECKLISTS_PRODUCAO.md`.
2. Confirmar que os buckets `documentos` e `contratos` existem em Storage (criados pelas migrations #7 e #10 via `INSERT INTO storage.buckets ... ON CONFLICT DO NOTHING` — não é um passo manual separado, mas vale conferir no painel).
3. Confirmar que o primeiro admin foi criado e consegue logar antes de convidar o resto da equipe.
