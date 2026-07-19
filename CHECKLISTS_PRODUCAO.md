# Checklists de Produção — Legal Hub Pro

Fase 4 do pedido do arquiteto principal. Cada item abaixo foi verificado contra o código/config reais do projeto nesta data (não é um checklist genérico de deploy Cloudflare+Supabase) — onde não deu para verificar sem acesso a painéis externos (Supabase Dashboard, Cloudflare Dashboard, GitHub Settings), isso está marcado explicitamente como "verificar manualmente", não afirmado como certo.

## 1. Variáveis de ambiente

`.env.example` (raiz do projeto) já lista as 6 variáveis usadas — conferido contra todo uso de `import.meta.env.VITE_*` e `process.env.*` no código-fonte:

| Variável | Onde é lida | Quando é necessária |
|---|---|---|
| `VITE_SUPABASE_URL` | `client.ts` (navegador) | Build-time — o Vite grava o valor literal no bundle. Sem ela, o build **compila** mas o app fica sem Supabase funcional em runtime. |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | `client.ts` (navegador) | Idem — build-time. |
| `SUPABASE_URL` | `client.server.ts`, `auth-middleware.ts` | Runtime, no Cloudflare Worker (server functions e SSR). |
| `SUPABASE_PUBLISHABLE_KEY` | `auth-middleware.ts` | Runtime, no Worker. |
| `SUPABASE_SERVICE_ROLE_KEY` | `client.server.ts` | Runtime, no Worker — só usada dentro de `.handler()` de server functions admin (`src/lib/admin-users.ts`). **Nunca** deve ir para o bundle do cliente; confirmado por grep no `dist/client/` que a string não aparece lá. |
| `VITE_SUPABASE_PROJECT_ID` | Não referenciada em nenhum arquivo `.ts`/`.tsx` do projeto | Não usada — pode ficar vazia. Provavelmente resíduo do scaffolding original. Não é um bloqueador, só ruído no `.env.example`. |

**Achado real:** `VITE_SUPABASE_URL`/`VITE_SUPABASE_PUBLISHABLE_KEY` (build-time, cliente) e `SUPABASE_URL`/`SUPABASE_PUBLISHABLE_KEY`/`SUPABASE_SERVICE_ROLE_KEY` (runtime, Worker) são **conjuntos de variáveis com momentos de configuração diferentes** — isso derruba um erro comum: definir só um dos dois conjuntos e achar que basta.

## 2. Checklist de Deploy

Ordem recomendada, do zero até o ar:

- [ ] `npm run typecheck && npm run lint && npm run test && npm run build` local, todos verdes (ou confirmar que o último push está verde no GitHub Actions — `.github/workflows/ci.yml`)
- [ ] **Secrets do GitHub Actions** (Settings → Secrets and variables → Actions do repositório): `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` configurados — sem eles o job de CI fica verde mesmo assim (o build não falha), mas o artefato não teria Supabase funcional se fosse o que é implantado. **Verificar manualmente no GitHub** — não é possível confirmar por aqui se já estão setados.
- [ ] **Migrations do Supabase**: `supabase db push` (ou aplicação manual via SQL Editor, 1 arquivo por vez, na ordem dos nomes) contra o projeto `nmnvxasazarqzuosajym`. Há 22 migrations em `supabase/migrations/`; nenhuma delas foi aplicada ao projeto remoto até onde este agente tem visibilidade — todas as rodadas anteriores geraram os arquivos mas nunca rodaram `db push` contra o projeto real, por decisão explícita do usuário de revisar antes de aplicar. **Isto é o maior bloqueador prático de deploy**: sem aplicar as migrations, tabelas como `tarefas`, `login_audit`, `contrato_templates`, os campos novos de `agenda_eventos` etc. não existem no banco e o app quebra ao tentar usá-los.
  - Atenção especial a `20260719110000_advbox_cliente_id_unique.sql`: ela mesma verifica duplicatas em `clientes.advbox_cliente_id` antes de criar a constraint única — se houver duplicatas reais, a migration **aborta com `RAISE EXCEPTION`** e imprime a query de diagnóstico. Isso é o comportamento esperado, não um bug; rode o diagnóstico e saneie antes de tentar de novo.
- [ ] **Buckets de Storage**: `documentos` e `contratos` são criados pelas próprias migrations (`INSERT INTO storage.buckets ... ON CONFLICT DO NOTHING`), então aplicar as migrations já resolve isso — não é um passo manual separado.
- [ ] **Secrets do Cloudflare Worker**: `wrangler.jsonc` hoje **não tem nenhum bloco `vars` ou `secrets`** configurado. Antes do primeiro deploy real:
  ```
  npx wrangler secret put SUPABASE_URL
  npx wrangler secret put SUPABASE_PUBLISHABLE_KEY
  npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
  ```
  Sem isso, toda server function (login, gestão de usuários, qualquer SSR autenticado) falha em produção com o erro "Variáveis de ambiente do Supabase não configuradas" que o próprio `client.server.ts`/`auth-middleware.ts` lançam de propósito.
- [ ] **Build + deploy**: não existe script `deploy` no `package.json` — rodar `npm run build && npx wrangler deploy` diretamente. (Recomendação de melhoria, não bloqueador: adicionar `"deploy": "npm run build && wrangler deploy"` ao `package.json` para não depender de decorar o comando.)
- [ ] **Smoke test pós-deploy** (checklist funcional mínimo, não automatizado):
  - [ ] Login com um usuário existente
  - [ ] Dashboard Executivo carrega sem erro no console
  - [ ] Criar uma Tarefa e marcá-la concluída
  - [ ] Gerar um PDF de contrato (com e sem modelo dinâmico configurado)
  - [ ] Criar um evento de Agenda recorrente e confirmar que as ocorrências aparecem
  - [ ] `/atividades` mostra o feed populado
  - [ ] Um usuário não-admin não consegue abrir `/config-usuarios` em modo de edição (só leitura)

## 3. Checklist de Backup

- [ ] **Antes de aplicar as 22 migrations pela primeira vez**: confirmar no painel do Supabase (Database → Backups) se o plano do projeto tem backup automático/PITR habilitado — **não verificável por aqui**, depende do plano contratado.
- [ ] Se não houver certeza sobre backup automático, rodar um dump manual antes de qualquer migration em produção:
  ```
  supabase db dump -f backup-pre-migrations-$(date +%Y%m%d).sql --db-url <connection-string>
  ```
- [ ] **Storage**: os buckets `documentos` e `contratos` guardam arquivos reais de clientes (documentos pessoais, contratos assinados) — confirmar se o backup do Supabase Storage está incluído no plano ou se precisa de um processo separado (ex.: sync periódico para outro bucket/S3). Não verificável sem acesso ao painel.
- [ ] **Tabelas de auditoria sem expurgo automático**: `audit_log`, `historico_operacional` e `login_audit` crescem indefinidamente — não há nenhuma rotina de purge/arquivamento no projeto. Não é urgente hoje (volume baixo), mas deve entrar no radar antes de 1-2 anos de uso contínuo, ou os índices desses índices começam a pesar nas consultas do `/atividades`.

## 4. Checklist de Rollback

- [ ] **Migrations não têm "down" automático** — nenhuma das 22 migrations neste projeto foi escrita com um par reversível. Reverter um schema change em produção significa **escrever uma nova migration** que desfaz o efeito (ex.: `DROP COLUMN`, `DROP POLICY` + recriar a antiga), nunca editar/apagar o arquivo já aplicado.
- [ ] **Cloudflare Workers**: `npx wrangler rollback` reverte para o deployment anterior imediatamente (Cloudflare mantém histórico de deployments) — use isto para reverter um deploy de **código** ruim. Isto **não** desfaz migrations de banco já aplicadas; código e schema têm ciclos de rollback independentes.
- [ ] **Constraint única de `advbox_cliente_id`**: se precisar reverter depois de aplicada, é `DROP INDEX idx_clientes_advbox_id_unique;` — trivial, sem risco de perda de dado (é só um índice).
- [ ] **Sem feature flags no projeto**: todo o trabalho desta rodada (Tarefas, Gestão de Usuários, Agenda avançada, Contratos com modelos, os 3 módulos de Fase 3) fica ativo para todos os usuários assim que o deploy sobe — não há um jeito de ligar/desligar um módulo individualmente sem reverter o deploy inteiro. Se quiser rollout gradual no futuro, isso exigiria introduzir alguma forma de flag (nem que seja um `is_admin` gate temporário), que não existe hoje.

## 5. Checklist de Homologação (Staging)

- [ ] **Não existe um segundo projeto Supabase de staging** — `supabase/config.toml` aponta para um único `project_id` (`nmnvxasazarqzuosajym`), presumivelmente o mesmo usado em desenvolvimento/produção até aqui. Antes de aplicar as 22 migrations pendentes, o caminho mais seguro é:
  1. Criar um projeto Supabase separado só para staging (ou usar `supabase start` local via Docker, se disponível no ambiente de quem for testar), e aplicar as migrations lá primeiro.
  2. Rodar o smoke test da seção 2 contra esse ambiente.
  3. Só então aplicar contra o projeto real.
- [ ] Se optar por testar local: `supabase start` sobe Postgres + Auth + Storage localmente; `supabase db reset` aplica todas as migrations do zero — é o jeito mais rápido de pegar erro de sintaxe/ordem entre migrations antes de tocar em dado real.
- [ ] **Roteiro manual de QA** (sem framework de teste E2E no projeto — Playwright/Cypress não estão instalados, então isto é manual por enquanto):
  - [ ] Cadastro de cliente novo (CRM) → mover pelo pipeline Kanban → gerar contrato
  - [ ] Cadastro de caso Salário-Maternidade → mover pelo pipeline SM até "Concedido" → aparece em `/pos-venda`
  - [ ] Criar tarefa, atribuir a um colaborador, concluir → aparece em "Produtividade da Equipe" no Dashboard
  - [ ] Convidar um usuário novo em `/config-usuarios`, bloquear e desbloquear a conta
  - [ ] Criar evento de Agenda com recorrência semanal (3x) → confirmar 3 linhas em `agenda_eventos` com o mesmo `recorrencia_id`
  - [ ] Errar a senha de login 5 vezes seguidas → confirmar bloqueio de 60s (trava client-side, não é o rate limit do Supabase Auth)
  - [ ] Conferir `/atividades` como admin (deve ver aba "Acessos") e como não-admin (aba "Acessos" deve vir vazia)

## O que este checklist não cobre (fora do escopo do código)

- Configuração de domínio customizado / DNS no Cloudflare — depende de decisão de infra fora do repositório.
- Política de retenção de backup do Supabase — depende do plano contratado, não do código.
- Qualquer processo de aprovação/change management humano antes de aplicar migrations em produção — decisão organizacional, não técnica.
