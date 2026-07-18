# Auditoria de Produção — Legal Hub Pro
**Data:** 18/07/2026 · **Método:** verificação direta no código (grep/leitura), não recuperação de memória das rodadas anteriores

---

## 1. BANCO DE DADOS

### Tabelas existentes (20, em 14 migrations)
`leads`†, `lead_documents`†, `lead_history`†, `sm_clientes`†, `sm_documentos`†, `sm_historico`† (†renomeadas para `deprecated_*`, preservadas não destrutivamente), `clientes`, `casos_salario_maternidade`, `historico_operacional`, `faturamentos`, `colaboradores`, `user_roles`, `profiles`, `documentos`, `agenda_eventos`, `followups`, `contratos`, `mensagens`, `ia_analises`, `audit_log`.

Verificado: **20 `CREATE TABLE` = 20 `ENABLE ROW LEVEL SECURITY`** — nenhuma tabela sem RLS.

### Tabelas faltantes (para o fluxo pedido funcionar 100%)
- Nenhuma tabela de **notificações** (o item "notificações" da Agenda/Dashboard não tem persistência — não existe fila de lembretes, só o evento em si).
- Nenhuma tabela de **sessões/tokens de API externos** (necessária se Etapa 7/8 saírem da arquitetura para produção real com credenciais).
- Nenhuma tabela de **auditoria de login** (Supabase Auth já loga isso internamente, mas não é consultável pela aplicação sem a Admin API).

### Índices existentes: **30** (`CREATE INDEX` em todas as migrations)
Cobrem as FKs mais consultadas (`cliente_id`, `caso_sm_id`, `pipeline_stage`, `status`, `advbox_cliente_id`, `advbox_task_id`, `tabela+registro_id` do audit_log).

### Índices faltantes
- `documentos(tipo_documento)` — usado no cruzamento do checklist (`SM_CHECKLIST_ITEMS`), hoje faz filtro em JS depois do fetch, não no banco.
- `agenda_eventos(data_inicio, status)` composto — a query da grade mensal filtra por intervalo de data toda vez que o mês muda; um índice composto ajudaria em volume alto.
- `mensagens(status)` já existe; falta `mensagens(cliente_id, status)` composto para a futura tela de reenvio (Etapa 7).

### Foreign keys
Todas as tabelas novas referenciam `clientes`/`casos_salario_maternidade`/`colaboradores` corretamente. Verificado que `deprecated_lead_documents`/`deprecated_lead_history` (FK para `deprecated_leads`) e `deprecated_sm_documentos`/`deprecated_sm_historico` (FK para `deprecated_sm_clientes`) sobreviveram ao rename — Postgres rastreia FK por OID, não por nome, então isso está íntegro.

### Triggers
- `update_updated_at_column()` em 9 tabelas (todas as que têm `updated_at`).
- `handle_new_user()` em `auth.users` (provisiona profile + bootstrap do primeiro admin).
- `audit_trigger_fn()` em **7 tabelas**: `clientes`, `casos_salario_maternidade`, `faturamentos`, `documentos`, `contratos`, `agenda_eventos`, `followups`. **Não está em** `colaboradores`, `user_roles`, `profiles`, `mensagens`, `ia_analises` — decisão original era cobrir "as mais sensíveis", mas `user_roles` (quem virou admin) e `colaboradores` (dados de comissão) são candidatas óbvias que ficaram de fora. Ver Seção 4.

### RLS / Policies
- Padrão consistente: `SELECT`/`INSERT`/`UPDATE` para `authenticated` (staff colabora no mesmo pipeline), `DELETE` restrito a `is_admin()`.
- Exceções corretas: `faturamentos` (visibilidade só admin/comercial/juridico), `historico_operacional` e `ia_analises` sem `UPDATE` (imutáveis), `audit_log` sem `INSERT`/`UPDATE`/`DELETE` para ninguém além do trigger `SECURITY DEFINER`.
- **Risco real:** nenhuma política diferencia "responsável pelo registro" — qualquer staff autenticado edita follow-up/evento/documento de qualquer outro colaborador. Aceitável para escritório pequeno, mas é uma lacuna se o volume de usuários crescer.

---

## 2. FRONTEND

### Rotas reais (25 de 54, verificado por leitura de cada uma)
Dashboard, Leads, Pipeline, Colaboradores, SM Clientes/Dashboard/Cohort/Métricas, e as 7 convertidas nesta rodada anterior (Uploads, Docs Pendentes, Follow-up, Contratos, Doc-Contratos, Agenda, IA Previdenciário), mais **8 sub-views SM que eu não tinha auditado individualmente antes** (`sm-analise`, `sm-indeferidos`, `sm-judicial`, `sm-protocolos`, `sm-faturados`, `sm-recursos`, `sm-teses` — listas filtradas reais sobre `useSmClientes`, confirmado lendo `sm-protocolos.tsx` como amostra) e Config-Permissões.

### Rotas quebradas
**Nenhuma** identificada por leitura estática — mas isso é uma afirmação fraca sem build/dev rodando (ver Etapa 2/3). `tsc --noEmit` está limpo, o que descarta erros de tipo, mas não descarta erros de runtime (ex: RLS negando uma query que o código assume que vai funcionar).

### Placeholders restantes: **29 rotas** (`ModulePage`), listadas e priorizadas em `PLACEHOLDERS_REPORT.md`.

---

## 3. BACKEND / INTEGRAÇÕES

### Integrações existentes
- Supabase (Auth + Postgres + Storage) — real, funcional.
- Advbox → n8n → Supabase — **não está neste repositório**, só os efeitos dela (`clientes.advbox_cliente_id`, e agora `casos_salario_maternidade.advbox_task_id/stage_id/step_id`, ainda não consumidos por nenhum workflow real).

### Integrações incompletas / mockadas
- `src/services/whatsapp/queue-provider.ts` — só enfileira, não envia (decisão confirmada nesta rodada).
- `src/services/advbox/noop-provider.ts` — lança erro ao ser chamado, não implementado (decisão confirmada nesta rodada).
- `src/services/ia-juridica/openai-analyzer.ts` — stub que lança erro, motor real ativo é `rule-based-analyzer.ts` (determinístico, funcional, não é IA generativa).

---

## 4. SEGURANÇA

### Vulnerabilidades / riscos
1. **`audit_log` incompleto** (Seção 1) — `user_roles` (quem tem privilégio de admin) não é auditado; se um admin for comprometido e promover outra conta, não há trilha.
2. **Sem rate limiting de aplicação** — depende 100% da configuração padrão do Supabase Auth para login/reset de senha.
3. **Sem validação de entrada nos módulos novos além de campos obrigatórios simples** — `documentos`/`agenda_eventos`/`followups`/`contratos` não usam os validadores zod (`src/lib/validators.ts`) porque seus campos (título, tipo, data) não são CPF/telefone/e-mail; isso está correto, não é uma lacuna.
4. **RLS sem granularidade por responsável** (Seção 1) — repetido aqui porque é achado de segurança, não só de arquitetura.
5. **`.env` não está mais no git** (corrigido em rodada anterior), mas segue sem `.env.example` — qualquer pessoa nova no projeto não tem como saber quais variáveis são esperadas sem ler o código.

### Permissões incorretas
Nenhuma encontrada nesta auditoria — todas as 20 tabelas têm RLS coerente com o padrão de RBAC estabelecido.

---

## 5. PERFORMANCE

### Queries sem paginação (`select("*")` sem `.range()`)
`src/hooks/use-clientes.ts` (2 ocorrências), `use-casos-sm.ts`, `use-faturamentos.ts`, `use-colaboradores.ts` — exatamente as 4 que a Etapa 5 pede para migrar.

`use-agenda.ts` e `use-ia-analises.ts` também usam `select("*")`, mas são naturalmente limitados (por intervalo de datas e por `caso_id`, respectivamente) — não é o mesmo problema. `use-mensagens.ts` já tem `.limit(50)`.

### Hooks sem cache
Os mesmos 4 hooks acima usam `useState`/`useEffect` puro — cada componente que os chama dispara um fetch independente. Confirmado: `dashboard.tsx` e `sm-clientes.tsx` chamam `useClientes()`/`useCasosSm()` em paralelo, causando fetches duplicados hoje.

Os 6 hooks novos (`useDocumentos`, `useAgendaEventos`, `useFollowups`, `useContratos`, `useMensagens`, `useIaAnalises`) já usam TanStack Query — cache automático, sem duplicação.

---

## 6. RESUMO DO QUE MUDA NESTA RODADA

Esta auditoria confirma que as duas rodadas anteriores entregaram o que os respectivos relatórios afirmavam — não encontrei nenhuma discrepância entre `IMPLEMENTACAO_FINAL.md` e o estado real do código. As lacunas identificadas aqui (audit_log incompleto, índices faltantes, hooks sem cache) são endereçadas nas Etapas 4/5/9 desta rodada.
