# Auditoria Final de Produção — Fase 6

Reverifica os 8 pontos pedidos, um por um, contra o estado real do repositório nesta data (`git log -1`: `6d21f75`). Não reaproveita conclusão de relatório anterior sem reconferir o arquivo.

## 1. `package.json`

- Scripts: `dev`, `build`, `build:dev`, `preview`, `lint`, `format`, `typecheck`, `test`, `test:watch`, `test:ui`. **Não existe script `deploy`** — rodar `wrangler deploy` direto (documentado em `DEPLOY.md`).
- `devDependencies` inclui `wrangler` só de forma transitiva (via `@cloudflare/vite-plugin`) — não é uma dependência direta pinada. Funciona (`node_modules/.bin/wrangler --version` → `4.82.2`), mas uma atualização do `@cloudflare/vite-plugin` pode trocar a versão do wrangler disponível sem aviso.
- `npm audit` (rodado nesta auditoria): 15 vulnerabilidades (2 baixa, 7 moderada, 6 alta), todas em `devDependencies` transitivas (`vite`, `miniflare`, `undici`, `ws`, `postcss` via `@cloudflare/vite-plugin` e `@lovable.dev/vite-tanstack-config`). Confirmado com `npm ls` que nenhuma delas é dependência de produção nem entra no bundle do Worker.

## 2. `wrangler.jsonc`

```jsonc
{
  "name": "tanstack-start-app",
  "compatibility_date": "2025-09-24",
  "compatibility_flags": ["nodejs_compat"],
  "main": "@tanstack/react-start/server-entry"
}
```

**Nenhum bloco `vars` ou `secrets`.** As 3 variáveis de runtime do Worker (`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`) não estão configuradas em nenhum lugar do repositório — precisam ser setadas via `wrangler secret put` antes do primeiro deploy real (não vão em `vars` no arquivo porque `SUPABASE_SERVICE_ROLE_KEY` não pode ficar em texto plano versionado). Sem isso, `client.server.ts`/`auth-middleware.ts` lançam erro explícito ("Missing Supabase environment variable(s)") na primeira chamada.

## 3. `.github/workflows/*`

Só existe `ci.yml`: checkout → Node 22 → `npm ci` → `typecheck` → `lint` → `test` → `build`. O passo de build recebe `VITE_SUPABASE_URL`/`VITE_SUPABASE_PUBLISHABLE_KEY` via GitHub Secrets — **não verificável por aqui se esses secrets já estão configurados no repositório real** (precisa checar em Settings → Secrets and variables → Actions).

Não há workflow de deploy automático (`wrangler deploy` não roda em nenhum CI) — todo deploy é manual hoje.

## 4. `src/start.ts`

```ts
export const startInstance = createStart(() => ({
  functionMiddleware: [attachSupabaseAuth],
}));
```

Confirmado presente e correto (era o achado SEC-001 da rodada anterior — sem este arquivo, nenhuma server function recebia o Bearer token do usuário). Comentário do arquivo estava referenciando um caminho antigo (`src/server/admin-users.server.ts`, que não existe mais); corrigido nesta rodada para apontar para `src/lib/admin-users.ts`.

## 5. Autenticação

- `src/hooks/use-auth.tsx`: `signIn`, `signOut` (grava `login_audit` antes de encerrar a sessão), `resetPassword`, `updatePassword`. **`signUp` foi removido nesta rodada** — cadastro público fechado do lado da UI (ver seção Segurança).
- `src/routes/login.tsx`: só tem os modos "Entrar" e "Recuperar senha". Trava de força-bruta client-side (`login-throttle.ts`, 5 tentativas/5min → 60s de lockout) — documentada como mitigação de UX, não controle de segurança real (quem fala direto com a API do Supabase ignora).
- Bootstrap do primeiro admin: `handle_new_user()` (trigger em `auth.users`) promove automaticamente a **primeira conta já criada no sistema** a `admin`, se `user_roles` estiver vazia. Com o cadastro público fechado, isso precisa acontecer via painel do Supabase (Authentication → Users → Add User/Invite) na primeira instalação — documentado em `DEPLOY.md`.

## 6. Server functions

4 funções em `src/lib/admin-users.ts`, todas com o mesmo padrão: `.middleware([requireSupabaseAuth])` + `assertAdmin()` explícito no início do handler (porque `supabaseAdmin` ignora RLS, a autorização tem que ser checada em código):

| Função | O que faz | Nesta rodada |
|---|---|---|
| `listAuthUsers` | Lista usuários via Admin API | Sem mudança |
| `inviteUser` | Convida por e-mail | **Corrigido**: agora envia `redirectTo` apontando para `/reset-password` (antes usava o Site URL padrão do projeto, que pode não bater com o domínio real) |
| `setUserBanned` | Bloqueia/desbloqueia conta | Sem mudança |
| `sendAdminPasswordReset` | Admin força redefinição de senha de outro usuário | **Corrigido**: mesmo problema de `redirectTo` que `inviteUser` |

Confirmado por leitura: nenhuma das 4 confia em RLS para autorização — todas checam `user_roles` manualmente antes de chamar a Admin API.

## 7. Migrations

22 arquivos em `supabase/migrations/`, nunca aplicados ao projeto remoto (`nmnvxasazarqzuosajym`) até onde este agente tem visibilidade — decisão explícita e repetida do usuário em rodadas anteriores de só gerar os arquivos para revisão manual antes de `db push`. Detalhamento completo (ordem, pré-requisitos, riscos por migration) em `MIGRATION_RUNBOOK.md`.

Verificado nesta auditoria: 23 `CREATE TABLE` = 23 `ENABLE ROW LEVEL SECURITY` (1:1, nenhuma tabela sem RLS).

## 8. RLS / RBAC

- `app_role` enum: `admin`, `juridico`, `comercial`, `operacional`, `crm_comercial`.
- `has_role(_user_id, _role)` e `is_admin(_user_id)` — funções `SECURITY DEFINER`, evitam recursão de RLS ao checar papel dentro de uma policy da própria `user_roles`. Padrão correto, confirmado por leitura de `20260718120000_rbac_foundation.sql`.
- Padrão de policy consistente em todas as 23 tabelas: staff autenticado faz `SELECT`/`INSERT`/`UPDATE`, `DELETE` restrito a `is_admin()`. Exceções corretas e intencionais: `faturamentos` (só admin/comercial/juridico veem), `historico_operacional`/`ia_analises`/`audit_log`/`login_audit` sem `UPDATE` (imutáveis por design).
- Auditoria (`audit_trigger_fn()`) cobre 11 das 23 tabelas hoje (conferido com `grep -h "CREATE TRIGGER audit_"` em todas as migrations): `clientes`, `casos_salario_maternidade`, `faturamentos`, `documentos`, `contratos`, `agenda_eventos`, `followups`, `tarefas`, `user_roles`, `profiles`, `contrato_templates`. Das 12 restantes: 6 são as tabelas legadas renomeadas para `deprecated_*` (não fazem mais sentido instrumentar), `audit_log`/`login_audit` não se auditam a si mesmas, `historico_operacional` já é o próprio log de eventos de negócio — a lacuna real é só `colaboradores`, `mensagens` e `ia_analises`. Risco baixo (não são dados de permissão), não corrigido nesta rodada por estar fora do que foi pedido como bloqueador.
- **Risco que permanece sem mudança**: nenhuma policy diferencia "responsável pelo registro" — qualquer staff autenticado edita follow-up/evento/documento/tarefa de qualquer colega. Aceitável para uma equipe pequena, vira relevante se o número de usuários crescer.

## Resumo dos riscos restantes (pós-Fase 6)

| Risco | Gravidade | Ação |
|---|---|---|
| Migrations nunca aplicadas ao projeto remoto | Crítica | Ver `MIGRATION_RUNBOOK.md` |
| Secrets do Worker não configurados | Crítica | Ver `DEPLOY.md` |
| "Allow new users to sign up" ainda pode estar ligado no painel do Supabase | Alta | Verificar/desligar manualmente — código já fechou o caminho pela UI, mas a API do Supabase Auth em si só é fechada no painel |
| Sem staging | Alta | Ver `DEPLOY.md` |
| 15 vulnerabilidades de dependência (dev-only) | Baixa | `npm audit fix` quando houver janela para validar que não quebra o build |
| Sem diferenciação de "dono do registro" nas policies | Baixa hoje | Documentado, não corrigido — fora do escopo desta rodada |
