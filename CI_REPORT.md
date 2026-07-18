# Relatório — CI/CD (Etapa 10)

## O que foi criado
`.github/workflows/ci.yml` — GitHub Actions, roda em todo `push` e `pull_request`, qualquer branch:

1. `actions/checkout@v4`
2. `actions/setup-node@v4` com **Node 22** (não 20 — ver `NODE22_REPORT.md`; rodar CI em Node 20.18 reproduziria o mesmo `ERR_REQUIRE_ESM` que travava o build antes desta rodada)
3. `npm ci`
4. `npm run typecheck` (script novo — `tsc --noEmit`)
5. `npm run lint` (script já existia; só passa a ser confiável porque a Etapa 2 normalizou a formatação do projeto inteiro)
6. `npm run test` (script novo — `vitest run`, ver `TEST_REPORT.md`)
7. `npm run build`, com `VITE_SUPABASE_URL`/`VITE_SUPABASE_PUBLISHABLE_KEY` vindo de GitHub Secrets (opcional — o build passa mesmo sem eles, ver nota abaixo)

## Por que essa ordem
Typecheck e lint são os mais rápidos e pegam a maioria dos erros óbvios — falham primeiro para dar feedback rápido. Teste depois (mais rápido que build). Build por último porque é o mais caro e, se os passos anteriores já passaram, é o que menos provavelmente falha.

## Sobre variáveis de ambiente no CI
Documentei em `BUILD_REPORT.md`: o build **compila com sucesso mesmo sem** `VITE_SUPABASE_URL`/`VITE_SUPABASE_PUBLISHABLE_KEY` definidas, porque o cliente Supabase só é instanciado sob demanda (via `Proxy`) quando o navegador de fato usa alguma chamada — o erro só aconteceria em runtime, não em build. Isso significa: **um CI verde não garante que o app funcione**, só que ele compila. Configurei o workflow para já passar essas duas variáveis como GitHub Secrets (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) — **você precisa cadastrá-los** em Settings → Secrets and variables → Actions do repositório no GitHub para o build de CI refletir um ambiente real; sem isso o job continua passando (não é um bloqueio), só não é 100% representativo.

Criei também `.env.example` (não existia) documentando todas as variáveis que o código realmente usa (`VITE_SUPABASE_*` para o cliente, `SUPABASE_*` para server functions, `SUPABASE_SERVICE_ROLE_KEY` para operações admin) — ajuda tanto para configurar os Secrets do CI quanto para qualquer pessoa nova configurar o `.env` local.

## Não testável neste ambiente
Não há como confirmar que o workflow roda com sucesso *de verdade* no GitHub Actions sem: (a) um remote configurado neste repositório (hoje é só local, `git remote -v` não retorna nada) e (b) um push real para o GitHub. Validei que cada comando individual (`npm ci` implícito via `npm install` já feito, `typecheck`, `lint`, `test`, `build`) funciona neste ambiente com Node 22 — o workflow YAML replica exatamente essa sequência, mas a primeira execução real no GitHub é o teste definitivo.

## Pendências (não implementadas nesta rodada, fora do pedido literal da Etapa 10)
- Deploy automático (o projeto usa Cloudflare via `@cloudflare/vite-plugin`/`wrangler.jsonc` — um job de deploy exigiria token da Cloudflare, que não tenho, mesma lógica das Etapas 7/8).
- Cache de build do Vite entre execuções (só cache de `node_modules` via `actions/setup-node` está configurado).
- Rodar `supabase db push` automaticamente no CI — deliberadamente não fiz isso; migrations de banco em produção não deveriam ser automáticas sem aprovação humana.
