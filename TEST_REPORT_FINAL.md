# Relatório de Testes — Fase 6

Escopo desta rodada: só os 5 fluxos críticos pedidos (Login, Gestão de Usuários, Tarefas, Agenda, Contratos), não uma tentativa de chegar a 80% de cobertura geral — esse objetivo já foi avaliado como fora de alcance sem instalar infraestrutura de teste de componente (`@testing-library/react`, que não está no projeto) e mockar Supabase/react-query para dezenas de hooks, conforme documentado em `RELATORIO_FINAL_FASE5.md`. Não foi instalada nenhuma dependência nova nesta rodada.

## Números

- Antes desta rodada: 57 testes, 6 arquivos.
- Depois: **83 testes, 10 arquivos** (+26, +45%).
- Cobertura de `src/**` (medida com `@vitest/coverage-v8 --coverage.all`, contra todo o código-fonte, não só o que os testes tocam): **7.89% de linhas** (era 7.36%). O ganho é pequeno em termos absolutos porque as extrações desta rodada são funções puras pequenas e cirúrgicas, não módulos inteiros — mas os 4 arquivos novos de `src/lib/` estão em **100% de cobertura** (statements/branches/funções/linhas), medido isoladamente.

## O que foi feito, por fluxo

### Login
Já estava coberto pela rodada anterior (`src/lib/login-throttle.ts` — 8 testes: limite de tentativas, expiração de lockout, normalização de e-mail, isolamento entre e-mails). Nenhuma mudança de teste nesta rodada — a mudança de código (fechar cadastro público, `login.tsx`) não introduziu lógica pura nova para testar; é remoção de UI.

### Gestão de Usuários
- **Novo**: `src/lib/user-status.ts` — extrai `deriveUserStatus()` de `config-usuarios.tsx` (a regra que decide se um usuário aparece como Bloqueado/Inativo/Convite pendente/Ativo, com a ordem de precedência entre esses 4 estados). Antes vivia como uma cadeia de ternários dentro do JSX, impossível de testar sem renderizar o componente inteiro.
- 6 testes: cada estado isoladamente + a regra de precedência (bloqueado sempre vence, mesmo que os outros critérios também batam) + os casos em que `authInfo` ainda não carregou (`null`/`undefined`).
- **Não coberto**: as 4 server functions de `src/lib/admin-users.ts` (`listAuthUsers`, `inviteUser`, `setUserBanned`, `sendAdminPasswordReset`) continuam em 0% — são `createServerFn(...).handler()`, acopladas ao `supabaseAdmin` real; testá-las exigiria mockar `@supabase/supabase-js` inteiro ou rodar contra um Supabase local, nenhum dos dois está configurado.

### Tarefas
- **Novo**: `src/lib/tarefa-status.ts` — extrai `isTarefaAtrasada()`/`contarTarefasAtrasadas()` de `tarefas.tsx`, onde a mesma expressão (`status !== "concluida" && status !== "cancelada" && prazo < hoje`) existia duplicada em dois lugares (o resumo do topo e o destaque de cada linha) com risco real de as duas cópias divergirem numa mudança futura. Agora é uma função só, usada nos dois lugares.
- 9 testes: pendente/em_andamento atrasados, prazo hoje não conta como atrasado, prazo futuro não atrasado, sem prazo nunca atrasado, concluída/cancelada nunca atrasadas mesmo com prazo vencido, contagem em lista mista, lista vazia.

### Agenda
- **Novo**: `src/lib/agenda-recorrencia.ts` — extrai `proximaData()` de `use-agenda.ts` (o cálculo que materializa cada ocorrência de um evento recorrente: diária/semanal/mensal).
- **Novo**: `src/lib/agenda-lembrete.ts` — extrai `isLembreteAtivo()` de `agenda-manager.tsx` (quando destacar visualmente um evento próximo do horário).
- 11 testes no total: soma correta por frequência, não mutação da data original, virada de mês (31/01 → março, comportamento nativo do `Date` documentado para não ser confundido com bug), janela de lembrete ativa/inativa/na borda, eventos concluídos/cancelados nunca mostram lembrete, evento sem `lembrete_minutos_antes` configurado.

### Contratos
Já estava coberto pela rodada anterior (`src/lib/contrato-pdf.test.ts` — geração com modelo dinâmico, interpolação de placeholders, PDF cresce quando o modelo tem cláusulas mais longas). Nenhuma mudança de teste nesta rodada — nenhuma lógica pura nova foi introduzida em Contratos na Fase 6.

## Por que não foram escritos testes de componente (render real)

Todos os 5 fluxos pedidos passam por componentes React que dependem de `useAuth`, `useQuery`/`useMutation` do TanStack Query, o cliente Supabase real, e `@tanstack/react-router`. Testar isso de verdade (simular um clique em "Convidar", por exemplo, e checar que o `toast` de sucesso aparece) exige:

1. Instalar `@testing-library/react` + `@testing-library/jest-dom` (não estão no projeto).
2. Um `QueryClientProvider` de teste com cache isolado por teste.
3. Mock do `@supabase/supabase-js` (ou de `src/integrations/supabase/client.ts` inteiro) — não existe hoje nenhum padrão de mock estabelecido no projeto para isso.

Nenhuma dessas três coisas existia antes desta rodada, e instalar infraestrutura de teste nova não estava no pedido desta Fase 6 ("não expandir escopo"). A estratégia adotada — extrair a lógica de negócio pura de cada fluxo para `src/lib/` e testá-la isoladamente — é o que dava para fazer com segurança dentro do escopo pedido: real ganho de proteção contra regressão nas partes que mais mudam (regras de status, cálculo de datas), sem o risco de uma instalação de dependência nova quebrar o build às vésperas de uma entrega final.

## Recomendação para uma próxima rodada (não executada aqui)

Se cobertura de componente for prioridade, o primeiro passo de menor risco é instalar só `@testing-library/react` (sem `@testing-library/user-event` ainda) e escrever 1 teste de fumaça por fluxo (ex.: `LoginPage` renderiza sem crashar com `useAuth` mockado) antes de tentar simular interações completas — valida a infraestrutura de mock antes de investir em testes mais profundos.
