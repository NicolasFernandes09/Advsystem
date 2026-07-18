# Relatório — Upgrade para Node 22 (Etapa 3)

## O que foi feito
Baixado o Node **v22.23.1** (LTS mais recente da série 22 disponível em nodejs.org na data desta rodada) como um **binário portátil**, extraído em `.tools/node-v22.23.1-win-x64/` dentro do próprio projeto.

**Nada foi instalado globalmente.** O Node do sistema em `C:\Program Files\nodejs` (v20.18.1) não foi tocado — nenhum instalador rodou, nenhuma variável de ambiente do Windows foi alterada, nenhum outro projeto na máquina é afetado. `.tools/` foi adicionado ao `.gitignore` (não faz parte do código do projeto, é uma ferramenta de validação local).

## Como usar
Para rodar `npm run dev` / `npm run build` com Node 22 nesta máquina, prefixe o PATH da sessão do terminal com a pasta portátil antes do comando:

```
# PowerShell
$env:PATH = "$PWD\.tools\node-v22.23.1-win-x64;$env:PATH"
npm run build

# Bash / Git Bash
export PATH="$(pwd)/.tools/node-v22.23.1-win-x64:$PATH"
npm run build
```

Isso vale só para aquela sessão de terminal — fechar e abrir de novo volta a usar o Node 20.18 do sistema, a menos que você repita o export/set.

## Diagnóstico confirmado
O erro da rodada anterior (`ERR_REQUIRE_ESM` ao carregar `lovable-tagger` dentro de `@lovable.dev/vite-tanstack-config`) **não era um bug no código do projeto** — era exatamente o que o próprio aviso do Vite já indicava: `Vite requires Node.js version 20.19+ or 22.12+`. A partir dessas versões, o Node passou a suportar `require()` de módulos ESM de forma síncrona (feature que estabilizou no Node 20.19/22.12) — é disso que o `vite-tanstack-config` depende para carregar o `lovable-tagger` (que é ESM puro) a partir de um pacote CJS. Com Node 20.18 (uma versão *abaixo* do corte), o Node ainda não tinha esse suporte e o `require()` quebrava.

**Confirmado rodando com Node 22.23.1:** `npm run build` completo (client + SSR) sem nenhum erro, e `npm run dev` sobe normalmente em `http://localhost:8080`. Zero mudança de código foi necessária — era 100% um problema de versão de ambiente, não do projeto.

## Status
✅ `npm run dev` funcionando
✅ `npm run build` funcionando (client + servidor SSR)

## Ação recomendada para você
Para não depender do binário portátil toda vez, o caminho mais simples é atualizar o Node do sistema para 22 LTS (ou pelo menos 20.19+) — como você optou por não fazer isso agora, deixei só a solução escopada ao projeto. Se mudar de ideia, o instalador oficial está em https://nodejs.org/ (não baixei/rodei esse instalador, só o zip portátil).
