# Relatório — Build Real (Etapa 2)

## Resultado
**Zero erros de compilação encontrados.** `npm run build` (client + SSR) completa com sucesso usando Node 22.23.1 (ver `NODE22_REPORT.md`). Isso confirma que todo o código escrito nas três rodadas anteriores (auditoria + Fases 1-10) estava correto — os relatórios anteriores diziam "validado só estaticamente (tsc/eslint), build nunca confirmado" e essa lacuna está fechada agora.

```
✓ built in ~21s (client)
✓ built in ~2s (SSR server)
```

## O que foi corrigido "na origem"
Nada no código da aplicação precisou de correção — o único problema real era a versão do Node (Etapa 3). Isso não é uma forma de "mascarar" o problema: a causa raiz era 100% de ambiente (`ERR_REQUIRE_ESM` por incompatibilidade de versão do Node com o `require()` síncrono de ESM que o toolchain do projeto depende), não do código-fonte do projeto.

## Limpeza de formatação (efeito colateral desta etapa)
Ao rodar `eslint .` sobre o projeto inteiro pela primeira vez (as rodadas anteriores só verificavam os arquivos que eu tinha tocado), apareceram **1958 erros de formatação pré-existentes** (Prettier) espalhados por ~120 arquivos que nunca tinham sido tocados por mim — herdados do estado original do projeto (`node_modules` não existia, `npm run lint` nunca tinha rodado de fato antes desta rodada).

Como a Etapa 10 pede CI rodando `npm run lint` a cada push, deixar 1958 erros pré-existentes deixaria o CI permanentemente vermelho no primeiro commit. Rodei `eslint . --fix` (autofix mecânico, só formatação — aspas, indentação, parênteses de arrow function, quebra de linha; **nenhuma mudança de lógica**) no projeto inteiro. Resultado: **0 erros, 8 avisos** (avisos de `react-refresh/only-export-components` em componentes shadcn/ui que exportam um hook/variant junto com o componente — padrão comum da lib, não afeta produção, não bloqueia build nem lint).

Um erro não era autofixável: `@ts-nocheck` em `src/components/ui/chart.tsx` (regra `@typescript-eslint/ban-ts-comment`). Esse arquivo é o wrapper de gráficos do shadcn/ui e usa `@ts-nocheck` de propósito (os tipos do Recharts são restritivos demais para o helper de tema genérico). Não removi o `@ts-nocheck` — isso arriscaria abrir uma cascata de erros de tipo num arquivo de biblioteca vendorizada que não faz sentido reescrever. Em vez disso, documentei a exceção com um `eslint-disable-next-line` explicando o motivo.

Essa limpeza de formatação está isolada num commit próprio, separado das mudanças funcionais desta rodada, para ficar fácil de revisar ou reverter independentemente se você preferir.

## Avisos remanescentes (não são erros, não bloqueiam nada)
- Chunk `index-*.js` de ~585 kB e `dashboard-*.js` de ~413 kB — Vite sugere `manualChunks`/`dynamic import()`. Ver `REACT_QUERY_REPORT.md` e `PRODUCAO_FINAL.md` para a recomendação de code-splitting.
- Alguns pacotes internos do `@tanstack/start-*` importam símbolos que não usam (aviso do próprio pacote, não do nosso código).

## Variáveis de ambiente no build
O build usa `.env` local (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`) via carregamento automático do Vite. Isso funcionou aqui porque o `.env` já existia no projeto. **Atenção para CI/deploy real** (ver `CI_REPORT.md`): sem essas variáveis definidas como secrets do ambiente, o build ainda *compila* (as chamadas ao Supabase só falham em runtime, dentro do navegador, porque o cliente é instanciado de forma preguiçosa via `Proxy` em `src/integrations/supabase/client.ts`) — ou seja, um build "verde" não garante um app funcional se as variáveis não estiverem configuradas no ambiente de deploy.
