# Relatório — Auditoria e Mapeamento Advbox (Etapa 8)

## Decisão confirmada
Você optou por **só evoluir a arquitetura de leitura, sem escrita real** — sem credenciais da API do Advbox, e para não arriscar conflitar com a sincronização atual do n8n.

## O que existe hoje (auditado, não presumido)

### Sincronização atual (fora deste repositório)
Advbox → n8n → Supabase. O único vestígio, do lado do banco, é:
- `clientes.advbox_cliente_id` (TEXT, sem constraint única — ver risco abaixo), criado na migration original de `clientes`.
- `casos_salario_maternidade.advbox_task_id`, `advbox_stage_id`, `advbox_step_id` (TEXT, nullable), adicionados na rodada anterior — **ainda não preenchidos por nenhum workflow real**, são só o espaço reservado.

Nenhum arquivo neste repositório faz uma requisição HTTP para a API do Advbox — confirmado por busca em todo o `src/`.

### Serviço desacoplado (`src/services/advbox/`)
- `types.ts` — interface `AdvboxService` com `buscarCliente`, `listarTarefas`, `listarHistorico`.
- `noop-provider.ts` — implementação ativa hoje: lança erro explicativo ao ser chamada (não tenta nenhuma requisição).
- **Novo nesta etapa:** `mapping.ts` — funções puras (sem I/O) documentando a correspondência esperada:
  - `mapAdvboxStageToPipelineStage(advboxStageId)` — hoje é um `Record` vazio (retorna `null` para qualquer entrada); fica pronto para você preencher com os IDs reais de estágio do funil configurado no Advbox assim que eu (ou você) tiver acesso a eles.
  - `inferirTipoAgendaFromTarefa(titulo)` — heurística por palavra-chave (audiência/protocolo/prazo/retorno/cobrança) para classificar uma tarefa do Advbox num `agenda_tipo` do sistema, já que a API do Advbox não expõe uma categoria 1:1 com os tipos de evento daqui.

## Mapeamento conceitual (Advbox ↔ Sistema)

| Conceito Advbox | Tabela/campo no sistema | Observação |
|---|---|---|
| Cliente | `public.clientes` (via `advbox_cliente_id`) | Chave de correlação já existe e já é usada pelo n8n |
| Caso/Processo | `public.casos_salario_maternidade` | Não há coluna de "processo Advbox" dedicada — o vínculo hoje é via `cliente_id` |
| Tarefa | `casos_salario_maternidade.advbox_task_id` / potencialmente `public.agenda_eventos` | Uma tarefa do Advbox mapeia naturalmente para um evento de agenda aqui, mas isso não está implementado (exigiria sincronização ativa) |
| Etapa/Fase do funil | `advbox_stage_id` / `advbox_step_id` → `pipeline_stage` | Mapeamento pronto para preencher (`mapping.ts`), mas vazio — não decidi por você quais estágios do Advbox correspondem a quais estágios daqui |
| Histórico/Movimentações | `public.historico_operacional` | Já existe e é populado pelo próprio sistema; não há de-para com o Advbox |

## Risco de duplicação com o n8n — análise
1. **`clientes.advbox_cliente_id` sem constraint `UNIQUE`** (identificado na primeira auditoria, ainda não corrigido): se o n8n fizer upsert por esse campo sem tratar concorrência, ou se algum fluxo manual criar um cliente com o mesmo `advbox_cliente_id` de outro já existente, o sistema não impede duplicata no banco. **Não adicionei a constraint nesta rodada** porque não sei se já existem duplicatas em produção (adicionar `UNIQUE` sobre dado sujo quebraria a migration). Recomendação: rodar `SELECT advbox_cliente_id, COUNT(*) FROM clientes WHERE advbox_cliente_id IS NOT NULL GROUP BY 1 HAVING COUNT(*) > 1` direto no Supabase antes de decidir.
2. **Qualquer integração direta futura (Sistema → Advbox) precisa saber quem "é dono" de cada campo.** Hoje o n8n escreve em `clientes`/`casos_salario_maternidade`. Se uma integração direta também escrever nesses campos, uma corrida entre os dois pode sobrescrever dado um do outro. A recomendação arquitetural (não implementada, é uma decisão de produto): a integração direta deveria **só ler** do Advbox e escrever em campos que o n8n não toca (como os `advbox_task_id/stage_id/step_id`, que hoje ninguém escreve), nunca nos campos que o n8n já possui.

## O que fica pendente (precisa de você)
- IDs reais dos estágios do funil configurado no Advbox, para preencher `ADVBOX_STAGE_TO_PIPELINE`.
- Confirmação com quem administra o n8n sobre quais campos são "propriedade" de cada lado antes de qualquer escrita direta.
- Credenciais da API do Advbox (token/chave), quando decidir seguir com integração direta de leitura.
