# Relatório Final — Fase 5

**Escopo:** consolida a rodada "Fases 1-5" pedida pelo arquiteto principal (Gestão de Usuários, Tarefas, Agenda avançada, Contratos com modelos, Dashboard Executivo expandido, Segurança, Banco, Testes, os 3 módulos Alta prioridade de placeholders, checklists de produção). Cobre apenas o que foi verificado diretamente no código, migrations, `git log` e execução real de `tsc`/`eslint`/`vitest`/`npm run build` nesta rodada — não reaproveita números de relatórios anteriores sem reconferir.

**Commits desta rodada:** 10, do `c9bcdc4` ao `4526898` — 44 arquivos alterados, 3498 inserções, 223 remoções (`git diff --stat 3f766c7..HEAD`).

---

## 1. O que foi encontrado

Achados reais, cada um com o que dispara o problema e o arquivo onde vive. Os marcados **[CORRIGIDO]** foram resolvidos nesta própria rodada (seção 2 detalha como); os demais continuam abertos (seção 4 prioriza o que fazer com eles).

### Segurança

| ID | Descrição | Gravidade | Arquivo | Status |
|---|---|---|---|---|
| SEC-001 | `src/start.ts` nunca existiu — nenhuma server function do projeto recebia o Bearer token do usuário automaticamente. Qualquer `createServerFn` que dependesse de `context.userId`/`context.supabase` (como as 4 novas de Gestão de Usuários) quebraria em runtime. | Crítica | `src/start.ts` (inexistente até esta rodada) | **[CORRIGIDO]** |
| SEC-002 | `user_roles` e `profiles` — as duas tabelas que registram "quem virou admin" e "quem foi bloqueado" — não tinham trigger de auditoria, apesar de `audit_trigger_fn()` já existir e cobrir 7 outras tabelas. | Alta | `supabase/migrations/20260718130700_audit_log.sql` (lacuna original) | **[CORRIGIDO]** |
| SEC-003 | Nenhum registro consultável de login/logout — só existe no log interno do Supabase Auth, que a aplicação não consulta. | Média | — (lacuna, não um arquivo com bug) | **[CORRIGIDO — parcialmente, ver ressalva]** |
| SEC-004 | Nenhum Content-Security-Policy, nem como header nem como meta tag. | Média | `src/routes/__root.tsx` | **[CORRIGIDO — parcialmente, ver ressalva]** |
| SEC-005 | Nenhuma barreira de tentativas repetidas de login na UI (o rate limit do Supabase Auth é a única linha de defesa, e não é auditável pelo código). | Média | `src/routes/login.tsx` | **[CORRIGIDO — parcialmente, ver ressalva]** |
| SEC-006 | **[NOVO, aberto]** Cadastro público continua aberto — qualquer pessoa cria conta em `/login` (modo "Cadastrar") sem convite. Mitigado por RBAC (fica sem papel até um admin promover), não eliminado. | Alta | `src/routes/login.tsx:56-58` | Aberto |
| SEC-007 | **[NOVO, aberto]** `wrangler.jsonc` não tem nenhum bloco `vars`/`secrets` — as 3 variáveis de runtime do Worker (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) não estão configuradas em lugar nenhum verificável no repositório. | Crítica (bloqueia deploy) | `wrangler.jsonc` | Aberto |
| SEC-008 | 15 vulnerabilidades de dependência via `npm audit` (2 baixa, 7 moderada, 6 alta) — todas em `devDependencies` transitivas de `@cloudflare/vite-plugin`/`@lovable.dev/vite-tanstack-config` (vite, miniflare, undici, ws, postcss). Confirmado via `npm ls` que nenhuma entra no bundle do Worker publicado — é risco de toolchain de build/dev, não de runtime de produção. | Baixa (dev-only) | `package.json` (devDependencies) | Aberto |

**Ressalva sobre os itens "corrigidos parcialmente":** login_audit é gravado pelo próprio cliente (`onAuthStateChange`), então um cliente comprometido simplesmente não chama a função de log — não é um substituto dos logs nativos do Supabase Auth. A trava de tentativas de login (`login-throttle.ts`) é só `localStorage`: quem fala direto com a API do Supabase ignora completamente. O CSP é uma `<meta>` tag, não um header HTTP — `frame-ancestors` não tem efeito nenhum nesse formato, e `script-src` precisa de `'unsafe-inline'` porque o TanStack Start injeta scripts de hidratação sem nonce (confirmado inspecionando o HTML servido pelo dev server). Os três foram implementados porque são estritamente melhores que nada, mas nenhum é uma barreira que resista a um atacante que não use a UI do navegador.

### Performance

| ID | Descrição | Impacto | Status |
|---|---|---|---|
| PERF-001 | `React.memo` tinha zero usos no projeto inteiro — todo card do Kanban (CRM e SM) re-renderizava a cada tecla digitada na busca ou a cada drag. | Alto em telas com muitos clientes | **[CORRIGIDO]** |
| PERF-002 | `use-roles.ts` era o último hook do projeto fora do TanStack Query (estado manual `useState`/`useEffect`). | Médio (cache/invalidação inconsistente) | **[CORRIGIDO]** |
| PERF-003 | Faltavam índices em `documentos(tipo_documento)` e `agenda_eventos(data_inicio, status)`. | Baixo no volume atual, cresce com o tempo | **[CORRIGIDO]** |
| PERF-004 | **[NOVO, aberto]** `audit_log`, `historico_operacional` e `login_audit` não têm nenhuma rotina de expurgo/arquivamento — crescimento é indefinido. | Baixo hoje, alto em 1-2 anos de uso | Aberto |
| PERF-005 | **[NOVO, aberto]** Cobertura de testes real é ~7% do código (medido com `@vitest/coverage-v8 --coverage.all`, não só os arquivos tocados pelos testes existentes), não os 80% pedidos. | Médio (risco de regressão silenciosa) | Aberto — ver seção 4 |

### Arquitetura

| ID | Descrição | Impacto | Status |
|---|---|---|---|
| ARCH-001 | Policy redundante/mal-nomeada em `profiles` ("Admins can update any profile ativo flag" fazia algo diferente do nome sugerido). | Baixo (risco de manutenção futura) | **[CORRIGIDO]** |
| ARCH-002 | `clientes.advbox_cliente_id` sem `UNIQUE` — duplicata possível nunca confirmada nem descartada. | Médio (integridade de dado de integração) | **[CORRIGIDO]** — migration autodiagnóstica: cria o índice único condicionalmente se não houver duplicata hoje; se houver, aborta com o diagnóstico exato em vez de assumir que está tudo limpo |
| ARCH-003 | **[NOVO, aberto]** 4 hooks (`use-clientes`, `use-casos-sm`, `use-faturamentos`, `use-dashboard-extras`) usam um teto `SAFETY_LIMIT` (1000-3000 linhas) em vez de paginação real — decisão documentada no próprio código (Kanban/Dashboard precisam do dataset completo para agrupar/agregar), não um descuido, mas é um teto de escala real. | Baixo no volume atual de um escritório pequeno | Aberto (arquitetural, não trivial de resolver sem mudar como Kanban/Dashboard consomem dado) |
| ARCH-004 | **[NOVO, aberto]** As 22 migrations do projeto nunca foram aplicadas ao Supabase remoto (`nmnvxasazarqzuosajym`) — confirmado por decisão explícita e repetida do usuário em rodadas anteriores de só gerar os arquivos para revisão manual. | Crítico para o veredito de produção | Aberto — é o maior bloqueador single-item deste relatório |
| ARCH-005 | **[NOVO, aberto]** Não existe projeto Supabase de staging separado — `supabase/config.toml` aponta para um único `project_id`. | Alto (nenhuma migration foi testada contra um banco real antes de ir para produção) | Aberto |
| ARCH-006 | **[NOVO, aberto]** Não há script `deploy` no `package.json`, nem framework de teste E2E (Playwright/Cypress) instalado. | Baixo/médio (fricção operacional, não bloqueador técnico) | Aberto |
| ARCH-007 | **[NOVO, aberto]** Recorrência de Agenda materializa N linhas independentes no momento da criação — não existe edição/cancelamento em lote de "todas as ocorrências futuras", só individual por linha. | Baixo (limitação de UX documentada, não bug) | Aberto por design |
| ARCH-008 | **[NOVO, aberto]** `criarVersao()` de modelos de contrato faz 2 chamadas sequenciais (desativar versão antiga → inserir nova) sem transação — uma falha entre as duas pode deixar a categoria momentaneamente sem versão ativa. Documentado no próprio código. | Baixo (janela de corrida estreita, ferramenta de baixa concorrência) | Aberto |

### Bugs funcionais

| ID | Descrição | Impacto | Status |
|---|---|---|---|
| BUG-001 | `sm-clientes.test.ts` dentro de `src/routes/_authenticated/` gerava warning a cada build/dev por estar no diretório escaneado pelo roteador. | Baixo (ruído, não quebra) | **[CORRIGIDO]** (rodada anterior à compactação desta conversa, confirmado no `git log`) |
| BUG-002 | **[NOVO, aberto]** "Lembrete" de Agenda (`lembrete_minutos_antes`) só destaca visualmente o evento dentro do app — não existe canal de envio real (push/e-mail/WhatsApp) conectado. Documentado explicitamente na UI e no código, mas um usuário pode esperar uma notificação real e não recebê-la. | Baixo (expectativa, não falha técnica) | Aberto por design (sem canal de envio disponível nesta rodada) |

---

## 2. O que foi corrigido (arquivo por arquivo)

| Arquivo | O que mudou |
|---|---|
| `src/start.ts` (criado) | Ativa `attachSupabaseAuth` como `functionMiddleware` global — sem isto, SEC-001 tornaria qualquer server function autenticada inoperante |
| `supabase/migrations/20260719090000_fix_profiles_redundant_policy.sql` | Remove a policy redundante de `profiles` (ARCH-001) |
| `supabase/migrations/20260719140000_auditoria_permissoes_login.sql` | Estende `audit_trigger_fn()` para `user_roles`/`profiles` (SEC-002); cria `login_audit` com RLS restrita a admin (SEC-003) |
| `src/hooks/use-auth.tsx` | Registra evento `signed_in` em `onAuthStateChange` e `signed_out` dentro de `signOut()` (antes de encerrar a sessão, já que a policy de RLS exige `auth.uid()` válido) |
| `src/routes/__root.tsx` | Adiciona meta tag CSP (SEC-004) |
| `src/lib/login-throttle.ts` + `src/routes/login.tsx` | Trava de 5 tentativas/5min com lockout de 60s (SEC-005) |
| `src/components/crm/pipeline-kanban.tsx`, `src/components/sm/sm-pipeline.tsx` | `React.memo` nos cards + `onSelect` estável em vez de closure por render (PERF-001) — o memo sozinho não bastava sem essa segunda mudança |
| `src/hooks/use-roles.ts` | Reescrito de estado manual para `useQuery`/`useMutation` (PERF-002), API externa preservada (zero mudança nos consumidores, verificado com `tsc --noEmit`) |
| `supabase/migrations/20260719120000_missing_indexes.sql` | Índices em `documentos.tipo_documento` e `agenda_eventos(data_inicio, status)` (PERF-003) |
| `supabase/migrations/20260719110000_advbox_cliente_id_unique.sql` | Índice único condicional em `clientes.advbox_cliente_id` (ARCH-002) |
| `src/lib/contrato-pdf.ts` | Aceita modelo dinâmico opcional; sem modelo, mantém o texto genérico fixo de sempre (retrocompatível) |

---

## 3. O que foi criado (arquivo por arquivo)

### Gestão de Usuários
`src/lib/admin-users.ts`, `src/hooks/use-admin-users.ts`, `src/routes/_authenticated/config-usuarios.tsx` (reescrito de `ModulePage`) — convite, bloqueio/desbloqueio, redefinição de senha via Supabase Admin API, autorização verificada em código (`assertAdmin`) porque `supabaseAdmin` ignora RLS.

### Tarefas
`supabase/migrations/20260719100000_tarefas.sql`, `src/hooks/use-tarefas.ts`, `src/routes/_authenticated/tarefas.tsx` (reescrito) — CRUD completo, prioridade, prazo, status, paginação real.

### Dashboard Executivo (expansão)
`src/hooks/use-dashboard-extras.ts`, mudanças em `src/components/dashboard/executive-dashboard.tsx` e `src/routes/_authenticated/dashboard.tsx` — Judicializados/Arquivados/SLA de exigências (derivados de campos já existentes), tempo médio por etapa (derivado de `historico_operacional`, dado real já gravado) e tempo médio por colaborador (ciclo completo entrada→conclusão), produtividade da equipe (tarefas concluídas em 30 dias).

### Atividades Recentes, Recuperação de Leads, Pós-venda (Fase 3, os 3 Alta prioridade restantes)
`src/hooks/use-atividades.ts` + `src/routes/_authenticated/atividades.tsx` (feed unindo `audit_log`+`historico_operacional`+`login_audit`); `src/routes/_authenticated/recuperacao-leads.tsx` (lista `nao_fechou`/`nao_qualificado` + reengajar); `src/routes/_authenticated/pos-venda.tsx` (casos no grupo "Pós-concessão" já existente em `sm-types.ts` + agendamento de contato reaproveitando `followups`).

### Agenda avançada
`supabase/migrations/20260719150000_agenda_recorrencia_lembrete.sql` (colunas `recorrencia_id`/`lembrete_minutos_antes`), mudanças em `src/hooks/use-agenda.ts` e `src/components/agenda/agenda-manager.tsx` — visões Semana/Dia, filtros por tipo/responsável, recorrência materializada em N linhas, lembrete visual.

### Contratos — modelos dinâmicos
`supabase/migrations/20260719160000_contrato_templates.sql`, `src/hooks/use-contrato-templates.ts`, mudanças em `src/lib/contrato-pdf.ts` e `src/components/contratos/contratos-manager.tsx` — versionamento por append (índice único parcial garante 1 versão ativa por categoria no banco, não só na aplicação), placeholders `{{cliente_nome}}` etc.

### Testes
`src/lib/login-throttle.test.ts` (8), `src/lib/contrato-pdf.test.ts` (+2), `src/lib/validators.test.ts` (+9), `src/services/advbox/mapping.test.ts` (5) — 24 testes novos (30 → 57, +90%). `@vitest/coverage-v8` instalado para medir cobertura real em vez de estimar.

### Produção
`CHECKLISTS_PRODUCAO.md` — deploy, backup, rollback, homologação, cada item conferido contra `wrangler.jsonc`, migrations e CI reais.

---

## 4. O que falta

### Crítico (bloqueia produção)
1. **Aplicar as 22 migrations ao Supabase remoto.** Nada nesta lista importa até isso acontecer — o app quebra ao tocar em qualquer tabela nova.
2. **Configurar os 3 secrets do Cloudflare Worker** (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY` via `wrangler secret put`) — sem isso, toda server function falha em runtime.
3. **Testar migrations em staging antes de produção** — não existe ambiente separado hoje; o risco de aplicar 22 migrations de uma vez direto em produção sem nunca terem rodado contra um banco real é alto.

### Importante (não bloqueia, mas deveria ser resolvido logo)
1. Fechar ou mitigar melhor o cadastro público aberto (SEC-006) — hoje qualquer um cria conta.
2. Expandir cobertura de testes de forma realista — 80% exigiria instalar `@testing-library/react` e escrever mocks de Supabase/react-query para dezenas de hooks; documentar isso como um projeto à parte, não um item de checklist.
3. Rodar `npm audit fix` nas dependências de dev (vite/miniflare/undici/ws/postcss) quando houver uma janela para validar que a atualização não quebra o build do Cloudflare plugin.
4. Decidir uma política de retenção para `audit_log`/`historico_operacional`/`login_audit` antes que o volume vire problema de performance.

### Melhoria (qualidade de vida, não urgente)
1. Adicionar script `"deploy"` ao `package.json`.
2. Considerar Playwright para pelo menos os 6-8 fluxos do roteiro de QA manual em `CHECKLISTS_PRODUCAO.md`.
3. Os 23 módulos ainda `ModulePage` restantes (todos Média/Baixa prioridade, listados em `PLACEHOLDERS_REPORT.md`) — nenhum é urgente, vários (Funil, Ranking, ROI, Leads por Origem) são só extrações de lógica que já existe no Dashboard.
4. Edição/cancelamento em lote de séries recorrentes na Agenda (ARCH-007).

---

## 5. Score atualizado

Metodologia idêntica à da última auditoria independente (`AUDITORIA_INDEPENDENTE.md`, nota 57/100): média simples de 8 dimensões, 0-100, cada uma justificada só pelo que existe no código hoje — nunca especulando sobre o que "provavelmente" funciona.

| Dimensão | Nota anterior | Nota atual | Delta | Por quê |
|---|---|---|---|---|
| Arquitetura | 70 | 76 | +6 | `start.ts` fechava um buraco real na cadeia de autenticação server-side; versionamento de contratos e recorrência de agenda seguem o mesmo padrão consistente do resto do projeto. Ainda sem staging, sem paginação real em 4 hooks. |
| Segurança | 58 | 68 | +10 | Maior salto da rodada: auditoria de permissões, login audit, CSP e trava de brute-force são reais, mas quase todos parciais/client-side — nenhum resiste a um atacante que não use o navegador. Cadastro público continua aberto. |
| Performance | 58 | 66 | +8 | `React.memo` foi de 0 para uso real onde importava (Kanban); 100% dos hooks agora em TanStack Query; 2 índices novos. Cobertura de teste real (~7%) e ausência de code-splitting seguem baixas. |
| Escalabilidade | — (não avaliada antes) | 55 | novo | Suficiente para o porte atual do escritório; o teto de `SAFETY_LIMIT` em 4 hooks e o crescimento sem expurgo das tabelas de auditoria são limites reais, não hipotéticos, para quando o volume crescer. |
| UX | 55 | 66 | +11 | Maior ganho perceptível para quem usa o sistema: 5 telas que eram "em construção" (Usuários, Tarefas, Atividades, Recuperação de Leads, Pós-venda) agora são reais, Agenda ganhou Semana/Dia/filtros, Contratos ganhou modelos. Ainda 23 de 54 rotas são placeholder. |
| Jurídico | — (não avaliada nesse recorte antes) | 74 | novo | Pipeline SM completo, checklist, IA-Jurídica baseada em regras, contratos com modelo, pós-venda — tudo real. IA por LLM (CNIS, jurisprudência, resumo, petições) segue bloqueada por falta de credencial, não por falta de qualidade do que existe. |
| Comercial | — (não avaliada nesse recorte antes) | 68 | novo | Pipeline Kanban memoizado, recuperação de leads nova, dashboard com funil/origem/campanha. As telas dedicadas de Ranking/ROI/Funil/Campanhas/Comissões/Metas seguem como placeholder (todas Média prioridade, a maioria é extrair lógica que já existe no Dashboard). |
| Integrações | 30 | 30 | 0 | Sem mudança nesta rodada por decisão explícita do escopo ("sem credenciais externas") — WhatsApp e Advbox continuam arquitetura, não conexão real. Não é uma regressão, é uma dimensão que simplesmente não foi tocada porque não podia ser. |

### Nota final: **63/100** (era 57/100)

+6 pontos em relação à última auditoria independente. É um avanço real e verificável — 10 commits, 3498 linhas, 5 módulos que eram placeholder agora funcionam de ponta a ponta —, mas a causa raiz que travava a nota antes continua exatamente a mesma: **nenhuma dessas migrations foi aplicada a um banco real, e o Worker não tem os secrets configurados.** Enquanto isso não muda, a distância entre "código correto localmente" e "sistema funcionando em produção" não fecha, não importa quantos módulos novos sejam adicionados por cima.

---

## 6. Percentual de conclusão por módulo

| Módulo | % | Nota |
|---|---|---|
| CRM Comercial | 78% | Pipeline, recuperação de leads, dashboard comercial reais; faltam telas dedicadas (Média prioridade) |
| CRM Jurídico | 80% | Neste projeto, "CRM Jurídico" e "Salário-Maternidade" são o mesmo módulo — o escritório atua só nessa tese; não existe um módulo jurídico genérico separado |
| Salário-Maternidade | 85% | Pipeline completo, checklist, IA de triagem por regras, judicial, pós-venda |
| Documentos | 90% | CRUD + Storage + checklist cruzado, estável há várias rodadas |
| Agenda | 85% | Mês/Semana/Dia, filtros, recorrência, lembrete visual; falta drag-and-drop em Semana/Dia (só existe em Mês) |
| Contratos | 85% | PDF real + modelos versionados; falta assinatura eletrônica (nunca esteve no escopo) |
| Financeiro | 60% | Faturamentos e métricas agregadas existem; sem módulo dedicado de comissões/contas a pagar |
| Dashboard | 90% | O mais completo do sistema depois desta rodada |
| IA Jurídica | 50% | V1 por regras real e funcional; as 4 variantes por LLM seguem bloqueadas por credencial |
| Integrações | 35% | Arquitetura completa (fila, mapeamento, providers); zero conexão real, por decisão de escopo |
| Segurança | 70% | RBAC+RLS+auditoria+CSP parcial; cadastro público aberto e migrations não aplicadas pesam contra |
| Infraestrutura | 55% | CI real e build validado; sem staging, sem secrets do Worker, sem script de deploy |

### Percentual geral: **72%**

(Média simples dos 12 módulos acima.)

---

## 7. Veredito de produção: **NÃO**

O sistema **não está pronto para produção hoje**, apesar do avanço real desta rodada. A lista abaixo é exaustiva — não é retórica, é literalmente o que impede o "sim":

1. **As 22 migrations nunca foram aplicadas ao projeto Supabase remoto.** Sem isso, o deploy sobe um frontend que quebra na primeira query — não é um risco, é uma certeza.
2. **`wrangler.jsonc` não tem nenhum secret configurado.** Toda server function autenticada (login server-side, gestão de usuários, qualquer SSR que dependa de `context.supabase`) falha com erro de configuração ausente assim que alguém acessa o Worker publicado.
3. **Nunca houve um teste contra um ambiente real** — nem staging, nem produção. Todo "está funcionando" deste relatório vem de `tsc`/`eslint`/`vitest`/`npm run build` locais, que provam ausência de erro de tipo e de build, não comportamento correto contra um Postgres de verdade.
4. **Cadastro público continua aberto** sem convite — é uma decisão de produto pendente, não só técnica.
5. **Cobertura de testes real é ~7%**, não os 80% pedidos — qualquer mudança futura tem alto risco de regressão silenciosa fora dos poucos caminhos cobertos.

Se esses 5 pontos forem resolvidos — na ordem 1→2→3 primeiro, os outros dois podem correr em paralelo —, o sistema passa a ter uma base defensável para operar com uma equipe pequena. Os riscos residuais que sobrariam mesmo depois (e que valeria documentar como aceitos, não ignorados): CSP e trava de login são mitigação parcial, não uma barreira real contra um atacante técnico; as 4 tabelas com `SAFETY_LIMIT` têm um teto de escala que só vira problema com crescimento; e os 23 módulos placeholder restantes (todos Média/Baixa prioridade) continuam de fora, mas isso é escopo, não risco.
