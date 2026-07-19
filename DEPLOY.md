# Deploy — Legal Hub Pro

Documento único e definitivo de deploy. Complementa (não substitui) `MIGRATION_RUNBOOK.md` (detalhe migration a migration) e `CHECKLISTS_PRODUCAO.md` (checklist operacional de backup/rollback/homologação) — aqui está o passo a passo consolidado.

## Visão geral da stack

- **Frontend + SSR**: React 19 + TanStack Start, publicado como Cloudflare Worker (`wrangler.jsonc`, `main: "@tanstack/react-start/server-entry"`).
- **Backend**: Supabase (Postgres + Auth + Storage), projeto `nmnvxasazarqzuosajym` (`supabase/config.toml`).
- **CI**: GitHub Actions (`.github/workflows/ci.yml`) — typecheck, lint, test, build. Não faz deploy automático.

## 1. Supabase

### 1.1 Aplicar as migrations

Ver `MIGRATION_RUNBOOK.md` para o roteiro completo (ordem, o que cada uma faz, o que exige atenção). Resumo:

```bash
supabase login
supabase link --project-ref nmnvxasazarqzuosajym
supabase db push
```

**Nenhuma das 22 migrations foi aplicada até esta rodada.** Isso precisa acontecer antes de qualquer deploy do Worker fazer sentido — sem as tabelas, o app quebra na primeira query.

### 1.2 Bootstrap do primeiro admin

O cadastro público foi fechado nesta rodada (Fase 6) — não existe mais tela de "Cadastrar" no app. Depois de aplicar as migrations:

1. No painel do Supabase: **Authentication → Users → Add user** (ou **Invite**), crie a primeira conta com o e-mail de quem vai administrar o sistema.
2. O trigger `handle_new_user()` (criado na migration `rbac_foundation`) promove automaticamente essa primeira conta a `admin`, porque `user_roles` está vazia nesse momento.
3. Essa pessoa loga no app (`/login`) e a partir daí convida o resto da equipe por **Gestão de Usuários** (`/config-usuarios`) — nenhuma conta depois da primeira vira admin sozinha.

### 1.3 Fechar o cadastro público na origem

O código já não expõe UI de cadastro, mas a API do Supabase Auth (`signUp`) continua ativa por padrão no projeto até alguém desligar isso no painel: **Authentication → Providers → Email → desmarcar "Allow new users to sign up"**. Sem esse passo, alguém que descubra o endpoint do Supabase diretamente ainda consegue criar conta sem convite — o fechamento do código (Fase 6) reduz a superfície de ataque pela UI, mas não é o fechamento definitivo.

### 1.4 Redirect URLs (obrigatório para convite/redefinição de senha funcionarem)

`inviteUser` e `sendAdminPasswordReset` (`src/lib/admin-users.ts`) enviam `redirectTo: "<origem-da-requisição>/reset-password"`. O Supabase **rejeita silenciosamente** redirects para URLs que não estejam na allow-list do projeto. Antes do primeiro convite real:

**Authentication → URL Configuration → Redirect URLs** → adicionar `https://<seu-domínio-de-produção>/reset-password` (e o domínio de preview/staging, se houver).

## 2. Cloudflare Workers

### 2.1 Secrets (obrigatório — hoje não configurado)

`wrangler.jsonc` não tem nenhum `vars`/`secrets`. Antes do primeiro deploy:

```bash
npx wrangler secret put SUPABASE_URL
npx wrangler secret put SUPABASE_PUBLISHABLE_KEY
npx wrangler secret put SUPABASE_SERVICE_ROLE_KEY
```

Sem isso, `client.server.ts`/`auth-middleware.ts` derrubam qualquer server function com "Missing Supabase environment variable(s)" assim que alguém acessa o Worker publicado.

### 2.2 Build + deploy

Não existe script `deploy` no `package.json` hoje — rodar direto:

```bash
npm run build
npx wrangler deploy
```

`VITE_SUPABASE_URL`/`VITE_SUPABASE_PUBLISHABLE_KEY` precisam estar no ambiente **no momento do `npm run build`** (não depois) — são inlined no bundle do cliente pelo Vite, diferente das 3 variáveis do passo 2.1, que são lidas em runtime pelo Worker.

### 2.3 Rollback de deploy

```bash
npx wrangler deployments list
npx wrangler rollback [deployment-id]
```

Reverte o Worker para uma versão anterior imediatamente. **Não desfaz migrations de banco** — código e schema têm ciclos de rollback independentes (ver `MIGRATION_RUNBOOK.md`).

## 3. GitHub Actions

`ci.yml` roda em todo push/PR: `npm ci` → `typecheck` → `lint` → `test` → `build`. O passo de build usa 2 secrets do repositório:

- **Settings → Secrets and variables → Actions**: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`.

Sem esses 2 secrets, o CI continua verde (o build compila mesmo sem eles — o cliente Supabase só é instanciado em runtime no navegador), mas isso **não é o sinal de que o app funcionaria se fosse implantado** com esse artefato. Não verificável por este agente se já estão configurados — checar manualmente.

Não há workflow de deploy automático. Se quiser CD real depois, o próximo passo seria um job adicional que roda `wrangler deploy` em push para `main`, usando um `CLOUDFLARE_API_TOKEN` como secret adicional — não implementado nesta rodada por não ter sido pedido.

## 4. Variáveis de ambiente — referência completa

| Variável | Onde | Quando |
|---|---|---|
| `VITE_SUPABASE_URL` | Build (Vite inlina no bundle) | Antes de `npm run build` |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Build | Antes de `npm run build` |
| `SUPABASE_URL` | Runtime do Worker | `wrangler secret put` |
| `SUPABASE_PUBLISHABLE_KEY` | Runtime do Worker | `wrangler secret put` |
| `SUPABASE_SERVICE_ROLE_KEY` | Runtime do Worker (só em `src/lib/admin-users.ts`, nunca no bundle do cliente) | `wrangler secret put` |
| `VITE_SUPABASE_PROJECT_ID` | Não usada em nenhum arquivo do projeto | Pode ficar vazia |

Valores reais vêm do painel do Supabase: **Settings → API**.

## 5. Homologação (staging)

Não existe projeto Supabase de staging separado hoje (`supabase/config.toml` aponta só para o projeto real). Antes de aplicar as 22 migrations em produção pela primeira vez, o caminho mais seguro:

```bash
supabase start      # Postgres + Auth + Storage local via Docker
supabase db reset   # aplica as 22 migrations do zero
```

Roda o roteiro de QA manual (login, criar cliente, mover pipeline, gerar contrato, criar tarefa, evento recorrente, convidar/bloquear usuário — lista completa em `CHECKLISTS_PRODUCAO.md`) contra esse ambiente local antes de repetir os mesmos passos em produção.

## 6. Smoke test pós-deploy (produção)

1. Login com o admin bootstrapado (passo 1.2).
2. Dashboard Executivo carrega sem erro no console.
3. Convidar um segundo usuário em `/config-usuarios` — confirmar que o e-mail chega e o link de `/reset-password` funciona (valida o passo 1.4).
4. Criar uma Tarefa, gerar um PDF de Contrato, criar um evento de Agenda.
5. `/atividades` mostra o feed populado.

## 7. Rollback resumido

| O que reverter | Como |
|---|---|
| Deploy do Worker (código) | `npx wrangler rollback` |
| Uma migration específica | Nova migration que desfaz o efeito (ver tabela de reversibilidade em `MIGRATION_RUNBOOK.md`) — nunca editar um arquivo já aplicado |
| Estado do banco inteiro | Restaurar backup (`supabase db dump`/restore) — só se o dano for maior que o que uma migration de correção resolve |
