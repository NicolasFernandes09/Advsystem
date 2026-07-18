# Relatório — React Query Global (Etapa 5)

## O que foi migrado
`useClientes`, `useCasosSm`, `useFaturamentos`, `useColaboradores` — os 4 hooks listados — agora usam `useQuery`/`useMutation`/`useQueryClient` do TanStack Query, com **API pública idêntica à anterior** (mesmos nomes de campo, mesma assinatura de função em cada método exposto). Confirmado com `tsc --noEmit`: **zero mudança necessária em nenhum componente consumidor** (Kanban, Dashboard, formulários, páginas SM) — a troca foi inteiramente interna aos hooks.

Ganhos reais, imediatos, sem precisar de servidor rodando para confirmar (são propriedades do próprio React Query):
- **Cache compartilhado por `queryKey`** — `dashboard.tsx` e `sm-clientes.tsx` chamam `useClientes()`/`useCasosSm()` em paralelo; antes disso disparava 2 fetches idênticos, agora compartilham o mesmo cache.
- **Invalidação declarativa** — toda mutação (`create`/`update`/`updateStage`) invalida a query correspondente em vez de re-chamar a função de fetch manualmente; mais fácil de estender (ex: uma mutação em `casos_salario_maternidade` poderia futuramente invalidar `faturamentos` também, se um trigger de negócio exigir).
- **Deduplicação automática** de requisições concorrentes para a mesma `queryKey`.

## Sobre "eliminar `select(\"*\")`" e paginação — decisão consciente, não uma lacuna esquecida

Apliquei `.limit()` como **teto de segurança** em `useClientes` (1000), `useCasosSm` (1000) e `useFaturamentos` (2000) — protege contra um cenário patológico (dezenas de milhares de linhas) sem mudar o comportamento de hoje.

**Não implementei paginação real (`range()`/`offset` incremental) nesses três hooks.** Isso não é uma omissão — é porque as telas que os consomem **precisam do dataset completo** para funcionar:
- **Pipeline (Kanban)** agrupa clientes/casos por `pipeline_stage` no client-side — se o hook trouxesse só a "página 1", colunas do Kanban mostrariam contagens erradas e cards sumindo dependendo da ordenação.
- **Dashboard Executivo** agrega (soma, conta, calcula taxas) sobre o conjunto inteiro — paginar a fonte quebraria todo KPI e gráfico.
- **`/leads`** faz busca textual client-side sobre a lista completa — paginar sem mover a busca pro servidor faria a busca só encontrar resultados na página carregada.

Forçar `range()`/`limit()` nesses três só para "marcar a etapa como feita" teria **quebrado funcionalidade existente** — o que as regras desta própria rodada proíbem explicitamente ("não quebrar funcionalidades existentes"). A correção arquiteturalmente correta é redesenhar essas três telas (agregação via SQL no Dashboard, "carregar mais" por coluna no Kanban, busca server-side em `/leads`) — isso é trabalho de UX/produto, não uma troca mecânica de hook, e está registrado como pendência em `PRODUCAO_FINAL.md`.

`useColaboradores` **não recebeu paginação nem teto** de propósito: é a equipe interna do escritório (dezenas de pessoas, não milhares) e é consumida como dropdown de seleção em Agenda/Follow-up — paginar uma lista de "escolha o responsável" que cabe inteira na tela seria complexidade sem benefício real.

## Efeito colateral: limpeza de código morto
Ao reescrever `useCasoSmDetail` (não migrado — está fora do escopo, é hook de detalhe de um único caso, não a listagem principal, mas o arquivo inteiro foi reescrito), removi um bloco `if (casoId) { /* comentário, nada de código */ }` que não fazia nada — era um placeholder esquecido da rodada de correção de bugs anterior. Comportamento não mudou (o histórico continua filtrando só por `clienteId`, exatamente como antes).

## Hooks que continuam fora do padrão React Query
`useClienteDetail`, `useCasoSmDetail` (ambos hooks de detalhe/histórico de um único registro) e os hooks já criados nas rodadas anteriores que **já nasceram** em React Query (`useDocumentos`, `useAgendaEventos`, `useFollowups`, `useContratos`, `useMensagens`, `useIaAnalises`) — esses últimos não precisaram de migração, já estavam certos.

`use-roles.ts` (`useMyRoles`, `useProfilesWithRoles`) também continua no padrão antigo — não foi pedido nesta etapa, mas é candidato natural para a próxima leva se quiser continuar o processo.
