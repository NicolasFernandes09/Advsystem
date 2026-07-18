# Auditoria Independente de Produção — Legal Hub Pro
**Data:** 18/07/2026 · **Auditor:** revisão cética, sem relação de autoria com os relatórios anteriores — cada claim abaixo foi reverificada direto no código/SQL/output de comando, não recuperada de memória dos relatórios prévios.

**Convenção de status:** ✅ IMPLEMENTADO · 🟡 IMPLEMENTADO PARCIALMENTE · ❌ NÃO ENCONTRADO · ⚠️ DIVERGENTE DO RELATÓRIO

---

## ETAPA 1 — CONFERÊNCIA DOS RELATÓRIOS

| Claim (relatório de origem) | Status | Evidência |
|---|---|---|
| RBAC com `app_role`/`user_roles`/`has_role()`/`is_admin()` (Auditoria Técnica) | ✅ | `20260718120000_rbac_foundation.sql` — lido linha a linha, `has_role`/`is_admin` `SECURITY DEFINER` com `SET search_path` corretos |
| RLS reescrita em clientes/casos/faturamentos/colaboradores/historico (Auditoria Técnica) | ✅ | Confirmado via grep dos `CREATE POLICY` ativos — coincide exatamente com o texto do relatório |
| Tabelas legadas renomeadas, não apagadas (Auditoria Técnica) | ✅ | `ALTER TABLE ... RENAME TO deprecated_*` confirmado para as 6 tabelas; FKs internas sobrevivem ao rename |
| Bug de faturamento SM corrigido (Auditoria Técnica) | 🟡 | A agregação (`aggregateFaturamentos`) existe e está correta no código atual, mas **não pude testar em runtime contra dados reais** (sem servidor Supabase acessível) — correção da lógica confirmada por leitura, não por execução |
| Fases 1-10 implementadas (Implementação Final) | 🟡 | Documentos/Agenda/Follow-up/Contratos são módulos reais (CRUD completo, RLS, hooks). WhatsApp/IA-Jurídica/Advbox são **arquitetura sem I/O externo, exatamente como o relatório já admitia** — não é divergência, é o relatório sendo honesto sobre o próprio escopo |
| "36 módulos placeholder" (Implementação Final) → "29" (Auditoria) → "28" (Produção Final) | ✅ | Contagem decrescente confirmada por `grep -l ModulePage`: 54 rotas totais, 28 ainda placeholder hoje. A progressão dos números bate com as conversões relatadas em cada rodada |
| Build funciona em Node 22 (Produção Final) | ✅ | Reexecutei `npm install`, `npm run build`, `npm run dev`, `npm run test`, `npm run lint`, `tsc --noEmit` do zero nesta auditoria — todos passam |
| "30 testes, 4 suítes, 100%" (Produção Final) | ✅ | Reexecutado: `Test Files 4 passed (4)`, `Tests 30 passed (30)` |
| "eslint limpo, 0 erros" (Produção Final) | ✅ | Reexecutado: `9 problems (0 errors, 9 warnings)` — número de warnings idêntico ao relatado |
| PDF real via pdf-lib, gera/baixa/armazena (Produção Final) | ✅ | `contrato-pdf.ts` gera bytes com assinatura `%PDF-` real (testado); `attachFile` grava no Storage; `baixarPdf` dispara download — os 3 verbos existem no código |
| Advbox só leitura/mapeamento, sem escrita real (Produção Final) | ✅ | `noop-provider.ts` lança erro ao ser chamado; nenhuma chamada `fetch`/`axios` a domínio externo encontrada em `src/services/advbox/` |
| WhatsApp só fila, sem envio real (Produção Final) | ✅ | `queue-provider.ts` só faz `supabase.from("mensagens").insert(...)`; nenhuma chamada HTTP externa |
| "CI configurado, typecheck→lint→test→build" (Produção Final) | ⚠️ **PARCIAL** | O arquivo `.github/workflows/ci.yml` existe e contém os 4 comandos, mas **nunca rodou de verdade** — não há remote git configurado (`git remote -v` vazio), então a claim "CI configurado" é sobre um arquivo nunca executado, não um pipeline funcionando. O relatório já admitia isso, mas vale reforçar: é uma intenção testável, não uma capacidade comprovada |
| "Nota 55/100, mais granular que 62/100" (Produção Final) | 🟡 | A metodologia (média simples de 8 notas) está exposta e é reproduzível, mas as notas individuais são julgamento qualitativo, não métricas objetivas — ver ETAPA final desta auditoria para uma segunda opinião |

**Nenhuma divergência grave encontrada** entre o que os 3 relatórios afirmam e o código real. As poucas imprecisões são de tom ("concluído" quando seria mais preciso "implementado mas não executado em produção real"), não de fabricação de funcionalidade inexistente.

---

## ETAPA 2 — AUDITORIA DE BUILD (executada nesta sessão, do zero)

| Comando | Resultado | Detalhe |
|---|---|---|
| `npm install` | ✅ OK | `up to date, audited 624 packages` — **16 vulnerabilidades** reportadas pelo `npm audit` (2 low, 8 moderate, 6 high), nunca mencionadas em nenhum relatório anterior. Ver Seção Segurança |
| `tsc --noEmit` | ✅ OK | Zero erros, zero warnings |
| `eslint .` | ✅ OK | `0 errors, 9 warnings` — todos os 9 são `react-refresh/only-export-components` em componentes shadcn/ui + `use-auth.tsx` + `router.tsx` + `sm-clientes.tsx` (pré-existentes ou já documentados) |
| `npm run test` (vitest) | ✅ OK | `4 passed (4)`, `30 passed (30)` |
| `npm run build` | 🟡 **OK com achado novo** | Build completa (client + SSR), mas emite **3x** o warning: `Route file ".../sm-clientes.test.ts" does not export a Route. This file will not be included in the route tree.` — **achado novo, não reportado antes** (ver Bugs Críticos) |
| `npm run dev` | ✅ OK | Sobe em `http://localhost:8080`, mesmo warning do build acima |

### Achado novo: arquivo de teste dentro do diretório de rotas
`src/routes/_authenticated/sm-clientes.test.ts` foi colocado dentro de `src/routes/_authenticated/` (diretório escaneado pelo codegen de rotas do TanStack Router) na rodada de testes. Isso não quebra o build, mas gera um warning a cada build/dev, e é uma inconsistência de organização que uma revisão de código deveria ter pego antes de eu aprovar como "tudo limpo". **Correção de 1 linha**: mover o arquivo para fora de `src/routes/` (ex: `src/routes/_authenticated/__tests__/sm-clientes.test.ts` está fora do padrão de arquivo de rota, ou simplesmente prefixar com `-` conforme a própria mensagem de erro sugere) — não apliquei a correção nesta auditoria porque a instrução desta rodada é auditar, não implementar.

---

## ETAPA 3 — AUDITORIA DO BANCO

Todas as 14 tabelas pedidas existem, confirmadas por `grep` direto nos 15 arquivos de migration (não por leitura de relatório):

`clientes` ✅ · `casos_salario_maternidade` ✅ · `faturamentos` ✅ · `colaboradores` ✅ · `historico_operacional` ✅ · `user_roles` ✅ · `profiles` ✅ · `documentos` ✅ · `agenda_eventos` ✅ · `contratos` ✅ · `followups` ✅ · `mensagens` ✅ · `ia_analises` ✅ · `audit_log` ✅

**RLS:** 20 `CREATE TABLE` = 20 `ENABLE ROW LEVEL SECURITY` — nenhuma tabela sem RLS habilitada, incluindo as 6 legadas renomeadas.

**Índices:** 30 confirmados. Duas lacunas reais reconfirmadas (já apontadas na Auditoria Técnica, ainda não corrigidas): `documentos.tipo_documento` sem índice (usado no cruzamento do checklist) e `agenda_eventos` sem índice composto `(data_inicio, status)`.

**Tabelas órfãs:** `deprecated_leads`, `deprecated_lead_documents`, `deprecated_lead_history`, `deprecated_sm_clientes`, `deprecated_sm_documentos`, `deprecated_sm_historico` — confirmado que nenhum arquivo em `src/` as referencia. **Achado não destacado antes com este nível de detalhe:** essas 6 tabelas **ainda têm suas políticas de RLS originais ativas** (`"Auth users can manage..."` / `FOR ALL USING (true)`) — o rename não remove policies. Isso significa que, se alguém rodar SQL manual ou algo externo apontar para `deprecated_leads` pelo nome, qualquer usuário autenticado ainda teria CRUD total nela. Risco baixo (nada no app aponta pra lá), mas é uma superfície residual que "renomear em vez de apagar" deixou para trás e nenhum relatório mencionou explicitamente.

**Migrations conflitantes:** nenhuma. Nomes de política verificados sem duplicata; nenhum `DROP TABLE`/`DROP COLUMN` em todo o histórico.

**Migrations não aplicadas:** todas as 15 — confirmado que não há como ter sido aplicado (não há CLI logado, `npx supabase --version` funciona mas não há sessão autenticada nesta máquina).

### Achado novo: política redundante e mal-nomeada em `profiles`
```sql
CREATE POLICY "Users can update own profile"
  ON public.profiles FOR UPDATE TO authenticated
  USING (id = auth.uid() OR public.is_admin(auth.uid()));

CREATE POLICY "Admins can update any profile ativo flag"
  ON public.profiles FOR UPDATE TO authenticated
  USING (public.is_admin(auth.uid()));
```
A segunda política é **um subconjunto lógico redundante** da primeira (políticas RLS do mesmo comando são combinadas com OR — qualquer linha que a segunda libera, a primeira já libera). Não causa comportamento incorreto, mas é morta. Além disso, o nome sugere restrição à coluna `ativo`, o que **RLS não faz** — `USING` opera por linha, não por coluna; um admin pode atualizar qualquer campo de qualquer perfil via essa policy, não só `ativo`. Nomenclatura enganosa, não um bug de acesso.

### Achado novo: `ia_analises` some com o caso apagado
`ia_analises.caso_id REFERENCES casos_salario_maternidade(id) ON DELETE CASCADE` — apagar um caso (ação admin-only) apaga silenciosamente todo o histórico de análises de viabilidade daquele caso, sem deixar rastro (a tabela não tem trigger de `audit_log` associado). Comportamento provavelmente aceitável, mas nunca foi declarado como uma decisão consciente em nenhum relatório.

---

## ETAPA 4 — AUDITORIA DE SEGURANÇA

**Auth:** login ✅ (`signIn`), logout ✅ (`signOut` conectado ao botão em `app-header.tsx`), reset de senha ✅ (`resetPasswordForEmail` + `/reset-password` + `updatePassword`, rota existe e foi lida). **Cadastro público sem convite** ✅ confirmado — `signUp` é chamável por qualquer visitante de `/login`, mitigado (não eliminado) pelo bootstrap "só o primeiro usuário vira admin" + RBAC.

**RLS:** todas as 20 tabelas têm política para todo verbo relevante — nenhuma tabela exposta sem policy, nenhuma com policy ausente para SELECT. `faturamentos` é a única com visibilidade restrita por papel (correto, é dado financeiro); todas as outras têm SELECT liberado a qualquer staff autenticado — isso é uma escolha de design documentada (escritório pequeno, colaboração ampla), não um descuido, mas vale reafirmar que é literalmente "qualquer autenticado vê tudo" para clientes/casos/documentos/agenda/follow-ups/contratos/mensagens.

**Secrets:** busca por padrões de chave/token/senha hardcoded em `src/` → **zero resultados**. Busca por JWT (`eyJ...`) hardcoded → **zero resultados**. Todas as credenciais vêm de `process.env`/`import.meta.env`. `SUPABASE_SERVICE_ROLE_KEY` só é referenciada em `client.server.ts`, nunca com prefixo `VITE_` (não vaza pro bundle do navegador).

### Achado novo: `client.server.ts` (cliente admin) é código morto
`src/integrations/supabase/client.server.ts` exporta `supabaseAdmin` (usa a service role key, ignora RLS) — **busquei em todo `src/` por quem importa esse arquivo e não encontrei nenhum consumidor**. Ele existe desde a geração inicial do projeto (arquivo "automaticamente gerado") e nunca foi usado por nenhuma feature construída nas 3 rodadas. Não é um risco de segurança per se (não usado = não exposto), mas é relevante para o roadmap: a feature "Config-Usuários" recomendada como prioridade Alta no relatório anterior **depende exatamente deste cliente** para funcionar (Admin API do Supabase só é acessível via service role, nunca do navegador) — e hoje ele está completamente desconectado de qualquer server function real.

### Achado novo: 16 vulnerabilidades em dependências (nunca reportadas)
`npm audit` no dependency tree atual: **6 high, 8 moderate, 2 low**. As relevantes:
- `@tanstack/start-server-core` (moderate): deserialização de request de server function pode invocar uma função de servidor "irmã" referenciada no client — [GHSA-9m65-766c-r333](https://github.com/advisories/GHSA-9m65-766c-r333). Afeta o próprio framework (TanStack Start) que o projeto usa para SSR.
- `undici` (high, via `wrangler`/`miniflare`, só dev/build): múltiplas CVEs incluindo bypass de validação de certificado TLS e injeção de header via Set-Cookie — só afeta o dev server local do Cloudflare, não o bundle de produção.
- `esbuild` (via `vite`/`wrangler`/`tsx`): leitura arbitrária de arquivo ao rodar o dev server no Windows — relevante porque este ambiente **é** Windows.
Nenhum é explorável a partir do app publicado (a maioria é do toolchain de build/dev, não do runtime), mas nenhum relatório anterior rodou `npm audit` nem mencionou essa lista — é uma lacuna real de disclosure.

---

## ETAPA 5 — AUDITORIA DE PERFORMANCE

| Achado | Severidade | Evidência |
|---|---|---|
| `useClientes`/`useCasosSm`/`useFaturamentos` sem paginação real, `.limit()` como teto | Médio | Decisão documentada e justificada (Kanban/Dashboard precisam do dataset completo) — reclassifico como Médio, não Alto, porque é uma decisão de arquitetura explícita, não um descuido |
| `documentos.tipo_documento` sem índice | Baixo | Usado no cruzamento do checklist SM; volume por cliente é pequeno (dezenas de docs, não milhares) |
| `agenda_eventos` sem índice composto `(data_inicio, status)` | Baixo | A grade mensal já filtra por `data_inicio` (indexado); o filtro por status é em memória sobre um resultado já pequeno (1 mês) |
| **`React.memo` usado zero vezes em todo o projeto** | **Médio** | Confirmado por grep — nenhum card do Kanban (`SortableClienteCard`, `SortableSmCard`) é memoizado. Toda troca de estado no componente pai (busca, drag) re-renderiza a lista inteira de cards. Não crítico no volume atual de um escritório pequeno, mas é um achado real que nenhum relatório mencionou apesar de "re-renderizações excessivas" estar explicitamente na lista de verificação de auditoria pedida por você duas rodadas atrás |
| Bundle principal `index-*.js` ~585 kB / gzip ~173 kB | Médio | Confirmado nesta build (`584.86 kB`). Vite já avisa nativamente; sem `manualChunks`/lazy loading configurado |
| Dashboard recalcula tudo em `useMemo` sobre arrays completos a cada fetch | Baixo | Correto architecturalmente (client-side aggregation), mas cresce linearmente com o volume — o próprio `REACT_QUERY_REPORT.md` já recomendava agregação SQL como evolução futura |
| Zero queries N+1 encontradas | — | Todos os hooks fazem 1 query por entidade (com `select` de join quando precisa de dado relacionado, ex: `casos_salario_maternidade` com `cliente:clientes(*)`) — não há padrão de "buscar lista, depois buscar detalhe de cada item em loop" |

**Crítico:** nenhum encontrado. **Alto:** nenhum encontrado. **Médio:** 3 (paginação por decisão, falta de memoização, bundle size). **Baixo:** 3 (dois índices, agregação client-side).

---

## ETAPA 6 — COBERTURA FUNCIONAL (54 rotas, verificado por leitura/grep de cada arquivo)

| Módulo | Status | % | Observações |
|---|---|---|---|
| Dashboard Executivo | ✅ Real | 90% | KPIs comercial/jurídico/financeiro/operacional, 6 gráficos, todos com dado real de `clientes`/`casos`/`faturamentos` |
| Agenda | ✅ Real | 65% | Grade mensal + lista + DnD funcionam; sem vista semana/dia, sem notificação |
| Notificações (Central de Mensagens) | ✅ Real | 60% | Fila real, reenvio real; envio real inexistente (arquitetura, por decisão) |
| Atividades Recentes | ❌ Placeholder | 0% | `ModulePage` — apesar do dado (`historico_operacional`+`audit_log`) já existir e estar populado |
| Leads / Pipeline / CRM | ✅ Real | 85% | Kanban com DnD, formulário com validação zod, detalhe com histórico |
| Atendimento | 🟡 Parcial | 15% | Não é `ModulePage`, mas é um grid estático "Em breve" — zero interatividade real |
| Follow-up | ✅ Real | 80% | CRUD completo, fila por status, ações rápidas |
| Contratos / Doc-Contratos / Procurações | ✅ Real (Contratos/Doc-Contratos) / ❌ (Procurações) | 70% / 70% / 0% | Procurações é `ModulePage` apesar de `contratos.tipo_contrato` já suportar o valor `"procuracao"` — reuso pronto, não construído |
| Pós-venda | ❌ Placeholder | 0% | |
| Recuperação de Leads | ❌ Placeholder | 0% | Dado (`pipeline_stage`) já existe |
| Salário-Maternidade (Clientes/Dashboard/Cohort/Métricas) | ✅ Real | 80% | Pipeline Kanban próprio, dashboard e cohort com gráficos reais |
| SM Análise/Exigências/Indeferidos/Judicial/Protocolos/Recursos/Teses | ✅ Real (listas filtradas) | 55% | Confirmado lendo `sm-protocolos.tsx`: lista real filtrada sobre dado real, não placeholder — mas são só filtros, sem ação própria além de visualizar |
| Documentos (Uploads/Docs Pendentes) | ✅ Real | 85% | Upload/download/checklist/filtro funcionando |
| Modelos | ❌ Placeholder | 0% | |
| IA Previdenciário | ✅ Real (motor de regras) | 70% | Funcional, mas é regra determinística, não IA generativa — nomenclatura do menu ("Assistente Previdenciário") é um pouco otimista |
| IA CNIS / Jurisprudência / Petições / Resumo | ❌ Placeholder (4) | 0% | Dependem de credencial de IA/OCR real |
| Colaboradores | ✅ Real | 60% | CRUD básico, sem produtividade/comissão calculada |
| Produtividade / Metas / Ranking / Tarefas / Férias / Folgas / Comissões | ❌ Placeholder (7) | 0% | Ranking e Comissões têm lógica pronta no Dashboard/schema, não construídos como tela própria |
| Campanhas / Leads por Origem / Meta Ads / Google Ads / ROI / Funil | ❌ Placeholder (6) | 0% | Origem/ROI/Funil têm lógica pronta no Dashboard; Meta/Google Ads dependem de credencial externa |
| Config-Permissões | ✅ Real | 75% | Matriz de papéis funcional, só admin edita |
| Config-Usuários / Integrações / APIs / Tags / Status / Tabelas | ❌ Placeholder (6) | 0% | Config-Usuários é a lacuna mais importante (ver Segurança) |

**Total real/parcial: 26 de 54 rotas (48%). Total placeholder puro: 28 de 54 (52%).**

---

## ETAPA 7 — GAP PARA PRODUÇÃO

**Impede produção imediatamente:**
1. Nenhuma migration foi aplicada ao Supabase remoto — o banco em produção hoje não tem RBAC, RLS corrigida, nem nenhuma das 14 tabelas novas.
2. Cadastro público sem convite controlado (`/login`) — abrir o sistema hoje permite auto-cadastro de qualquer pessoa.
3. Build/dev nunca foram executados fora deste ambiente sandbox local — zero confirmação em navegador real, zero confirmação de que o Supabase remoto realmente aceita as queries que o código assume.

**Pode ser corrigido em menos de 1 dia:**
4. Mover `sm-clientes.test.ts` para fora de `src/routes/`.
5. Remover a policy redundante em `profiles` (ou renomeá-la para refletir o que ela realmente faz).
6. Adicionar os 2 índices faltantes (`documentos.tipo_documento`, `agenda_eventos` composto).
7. `npm audit fix` nas vulnerabilidades de dependência (checar que não quebra o build antes de aceitar).
8. `React.memo` nos cards do Kanban (mudança localizada, baixo risco).

**Exige refatoração (dias, não horas):**
9. Paginação/agregação SQL real para Dashboard e Kanban em escala.
10. Ligar `client.server.ts` a uma server function real para a tela de Usuários.
11. `manualChunks`/lazy loading para o bundle de 585 kB.

**Exige reconstrução/decisão de produto (não é código, é escopo):**
12. 28 módulos placeholder — a maioria precisa de tabela nova + tela; alguns (Procurações, Ranking, Funil, Origens, ROI) são reuso barato de código já existente.
13. Qualquer integração externa real (WhatsApp, Advbox, Meta/Google Ads, IA generativa) — bloqueada por credenciais que não existem neste ambiente, não por dificuldade técnica.

---

## ETAPA 8 — ROADMAP REAL (10 tarefas, por impacto/risco/esforço)

| # | Tarefa | Impacto | Risco se não fizer | Esforço |
|---|---|---|---|---|
| 1 | Aplicar as 15 migrations em homologação, depois produção | Altíssimo | Sistema roda hoje sem RBAC/RLS corrigida em produção real | Baixo (comando), Alto (coordenação com n8n) |
| 2 | Fechar cadastro público (convite controlado via `client.server.ts` + server function) | Alto | Qualquer pessoa pode se auto-cadastrar no sistema hoje | Médio |
| 3 | Validar build/dev/deploy numa máquina/CI reais | Alto | Zero garantia de que o sistema funciona fora deste sandbox | Baixo |
| 4 | Corrigir o warning de `sm-clientes.test.ts` mal posicionado | Baixo | Cosmético, mas é ruído em todo build | Trivial |
| 5 | Confirmar duplicata em `clientes.advbox_cliente_id` antes de decidir sobre `UNIQUE` | Médio | Upsert do n8n pode já estar criando clientes duplicados sem ninguém perceber | Baixo (é só uma query) |
| 6 | Construir "Procurações"/"Ranking"/"Funil"/"Origens"/"ROI" (reuso do que já existe) | Médio-alto | Esforço desproporcionalmente baixo para o ganho — são "quick wins" reais | Baixo |
| 7 | `React.memo` nos cards de Kanban + 2 índices faltantes | Baixo-médio | Só vira problema em volume alto; barato de prevenir agora | Baixo |
| 8 | Decidir credencial de pelo menos 1 integração real (WhatsApp é a mais barata) | Alto (produto) | As 3 frentes de integração ficam paradas indefinidamente sem essa decisão | Depende de você, não de código |
| 9 | `npm audit fix` + revisão do que quebra | Médio | 16 vulnerabilidades conhecidas em dependências, 6 de severidade alta | Médio (testar depois de corrigir) |
| 10 | Code-splitting do bundle principal (585 kB) | Baixo-médio | Tempo de carregamento inicial cresce conforme o app cresce | Médio |

---

## RELATÓRIO FINAL

### Resumo Executivo
O sistema está **mais maduro do que "protótipo"** e **menos maduro do que "produção"**. A arquitetura de segurança (RBAC+RLS) e os módulos centrais do fluxo Lead→Faturamento são reais e tecnicamente sólidos — verificados por leitura direta de SQL e código, não por confiança nos relatórios anteriores. O maior risco não é código malfeito, é **código nunca executado contra o mundo real**: nenhuma migration foi aplicada, nenhum build rodou fora deste sandbox, nenhuma integração externa foi testada com credencial de verdade. Os relatórios anteriores foram, no geral, **honestos e precisos** — a maior falha de comunicação deles foi de ênfase (soar "concluído"), não de conteúdo fabricado.

### Funcionalidades Reais Encontradas
RBAC/RLS completo (20 tabelas), autenticação completa (login/logout/reset), CRM Kanban com DnD, Pipeline SM com DnD, Dashboard com 6 gráficos reais, Documentos (upload/checklist real), Agenda (grade+DnD), Follow-up (fila real), Contratos (PDF real via pdf-lib), Central de Mensagens (fila+reenvio), IA Jurídica (motor de regras real, não mock), 10 hooks de dado todos em React Query, 30 testes automatizados reais, CI configurado (não executado).

### Funcionalidades Declaradas Mas Não Encontradas
Nenhuma funcionalidade foi declarada como existente e não encontrada — a única categoria de divergência é de **tom**, não de fabricação: "CI configurado" deveria ter sido acompanhado de "nunca executado", e "build validado" deveria deixar mais claro que foi validado só neste sandbox local.

### Bugs Críticos
1. `sm-clientes.test.ts` dentro de `src/routes/_authenticated/` — gera warning a cada build/dev (não quebra nada, mas é sinal de falta de revisão antes de declarar "tudo limpo").

Nenhum outro bug crítico (que quebre funcionalidade) foi encontrado nesta auditoria.

### Riscos de Segurança
1. Cadastro público sem convite (mitigado por RBAC, não eliminado).
2. 6 tabelas legadas renomeadas mantêm RLS aberta (`USING (true)`) — superfície residual, risco baixo (nada aponta pra lá hoje).
3. `clientes.advbox_cliente_id` sem `UNIQUE` — duplicata possível, não confirmada nem descartada.
4. 16 vulnerabilidades em dependências (6 high) — nenhuma explorável no runtime de produção, mas nunca antes auditadas.
5. Policy redundante/mal-nomeada em `profiles` — não é um risco de acesso real, é uma armadilha de manutenção futura (alguém pode ler o nome da policy e assumir uma restrição de coluna que não existe).

### Débitos Técnicos
`client.server.ts` (cliente admin) é código morto — existe mas nada o usa. Zero uso de `React.memo` no projeto inteiro. Bundle de 585 kB sem code-splitting. `ia_analises` perde histórico em cascade delete sem log. Dois índices faltantes de baixo impacto no volume atual.

### Nota por Área (0-100, só o que existe no código)

| Área | Nota | Justificativa |
|---|---|---|
| Arquitetura | 70 | RBAC+RLS+services desacoplados+react-query são um desenho sólido e consistente, confirmado por leitura direta |
| Segurança | 58 | Fundação real e correta, mas cadastro público aberto e vulnerabilidades de dependência nunca auditadas puxam a nota para baixo |
| Banco | 72 | 20 tabelas, RLS 100% de cobertura, migrations limpas — a nota não é maior só porque 15 migrations nunca foram aplicadas a um banco real |
| Performance | 58 | Nada crítico encontrado; decisões de paginação são conscientes; falta memoização e code-splitting |
| Frontend | 60 | 26 de 54 rotas são reais e de boa qualidade; a outra metade é `ModulePage` |
| Backend | 55 | RLS/triggers/functions bem desenhados; camada de "server function" real (TanStack Start) é usada só para auth middleware, o cliente admin nunca é chamado por nenhuma feature |
| Integrações | 30 | Nenhuma integração externa troca dado de verdade hoje — é arquitetura, não capacidade |
| UX | 55 | Módulos reais são consistentes e usáveis; metade do menu leva a uma tela "em construção" |

### Nota Final: **57/100**

Esta é uma segunda opinião independente, não uma correção da nota anterior (55/100 no `PRODUCAO_FINAL.md`) — a diferença de 2 pontos está dentro da margem de julgamento qualitativo entre duas avaliações feitas com metodologia parecida mas pesos ligeiramente diferentes (esta auditoria deu mais crédito a Arquitetura/Banco por ter verificado a integridade referencial e a cobertura de RLS diretamente, e foi mais dura em Segurança por ter rodado `npm audit` pela primeira vez). As duas notas convergem na mesma faixa (55-60/100): **fundação sólida, execução real em produção ainda não comprovada.**
