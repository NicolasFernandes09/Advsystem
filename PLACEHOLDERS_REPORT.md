# Relatório — Classificação dos Módulos Placeholder Restantes (Etapa 11)

**28 rotas** ainda são `<ModulePage>` ("em construção") — eram 29 no início desta rodada; `/notificacoes` foi convertida em Central de Mensagens na Etapa 7. Nenhum conteúdo fictício foi criado para as 28 restantes — esta é uma classificação de prioridade para você decidir a ordem de construção, não uma implementação.

## Prioridade Alta

| Módulo | Utilidade | Dependências | Esforço | Impacto |
|---|---|---|---|---|
| **Tarefas** (`/tarefas`) | Gestão de tarefas internas do escritório — hoje não existe nenhum lugar para atribuir/acompanhar "fazer X até Y" fora da Agenda (que é compromissos com hora marcada, não checklist de trabalho) | Nenhuma nova — schema análogo a `followups`/`agenda_eventos` | Médio (nova tabela + RLS + hook + UI, seguindo o padrão já estabelecido 6x nesta auditoria) | Alto — afeta todos os módulos operacionais (documentos pendentes, protocolos, prazos viram tarefas atribuíveis) |
| **Usuários** (`/config-usuarios`) | Hoje o único jeito de entrar no sistema é a tela de cadastro público (`/login`, modo "Cadastrar") — **qualquer pessoa pode se auto-cadastrar** e fica sem papel até um admin promover manualmente (mitigado, mas não eliminado, pela RBAC da 1ª auditoria). Uma tela de gestão de usuários supriria convite controlado + ativar/desativar conta | Nenhuma nova — `profiles`/`user_roles` já existem; precisa de Supabase Admin API (`auth.admin.*`) rodando **server-side** (nunca no cliente) | Médio — a complexidade é arquitetural (server function autenticada chamando a Admin API), não de UI | Alto — é lacuna de segurança/processo, não só de produto |
| **Recuperação de Leads** (`/recuperacao-leads`) | Lista clientes com `pipeline_stage` em `nao_fechou`/`nao_qualificado` para reengajamento — valor comercial direto e imediato | Nenhuma | Baixo — mesmo padrão de `sm-protocolos.tsx` (lista filtrada sobre dado que já existe) | Alto para o comercial, esforço mínimo |
| **Pós-venda** (`/pos-venda`) | É o último elo do fluxo que o próprio pedido desta rodada nomeia: "Lead → Contrato → Documentos → Análise → Protocolo → Faturamento" — falta o pós-venda para fechar o ciclo (satisfação, indicações, retenção) | Followups/Documentos já existem para reaproveitar | Médio — precisa definir com você o que "pós-venda" significa operacionalmente antes de desenhar o schema | Alto — completa o pipeline citado explicitamente no objetivo do sistema |
| **Atividades Recentes** (`/atividades`) | Feed global de tudo que aconteceu (`historico_operacional` + `audit_log` já existem e já são populados) — hoje esse dado existe mas não tem nenhuma tela que o mostre de forma consolidada | Nenhuma — é 100% dado que já é gravado | Baixo — é uma consulta + lista, dado já existe | Médio-alto: visibilidade operacional "de graça" (dado já pago, só falta mostrar) |

## Prioridade Média

| Módulo | Utilidade | Dependências | Esforço | Impacto |
|---|---|---|---|---|
| **Procurações** (`/procuracoes`) | `contratos.tipo_contrato` já aceita `"procuracao"` como opção no formulário — esta tela pode ser literalmente `<ContratosManager statusFilter... tipo="procuracao">`, o mesmo padrão de `/doc-contratos` | Nenhuma | Muito baixo (é reuso, não construção) | Médio |
| **Comissões** (`/comissoes`) | `colaboradores.comissao_percentual` já existe; falta só a tela que multiplica por `faturamentos` por consultora | Nenhuma | Médio | Médio-alto (financeiro sensível para a equipe) |
| **Ranking** (`/ranking`) | Dashboard já calcula "Ranking Consultoras" — esta tela seria a versão dedicada/expandida do mesmo cálculo | Nenhuma | Baixo (extrair lógica já escrita em `executive-dashboard.tsx`) | Médio |
| **Funil** (`/funil`) | Dashboard já tem o card "Funil Comercial" — mesma lógica, versão dedicada | Nenhuma | Baixo | Médio |
| **Leads por Origem** (`/leads-origem`) | Dashboard já tem "Origem dos Leads" — idem | Nenhuma | Baixo | Médio |
| **ROI** (`/roi`) | Dashboard já calcula ROI agregado — versão dedicada poderia detalhar por campanha | Nenhuma | Baixo-médio | Médio |
| **Metas** (`/metas`) | Definir e acompanhar metas comerciais/jurídicas por período/consultora | Nova tabela | Médio | Médio |
| **Campanhas** (`/campanhas`) | Gestão de campanhas de marketing (`clientes.campanha` já existe como campo livre) — CRUD de campanhas + métricas agregadas | Nenhuma (não depende de API externa — é dado próprio) | Médio | Médio |
| **Modelos** (`/modelos`) | Biblioteca de modelos de documento — poderia reaproveitar `gerarContratoPdf` generalizado para "qualquer modelo", não só contrato | Nova tabela de templates | Médio | Médio |
| **Produtividade** (`/produtividade`) | Métricas de produtividade por colaborador — ganha muito mais valor depois que `Tarefas` existir (hoje não há o que medir produtividade de tarefa) | Idealmente depois de `Tarefas` | Médio-alto | Médio (alto depois de Tarefas) |
| **Tabelas Auxiliares** (`/config-tabelas`) | Admin de listas de apoio (origens, tipos de documento, etc. hoje são strings livres espalhadas pelo código) | Nenhuma | Médio | Médio (qualidade de dado, não urgente) |
| **Tags** (`/config-tags`) | `clientes.tags` já existe (array); falta um CRUD de tags padronizadas em vez de digitação livre | Nenhuma | Baixo | Baixo-médio |
| **Gerador de Petições** (`/ia-peticoes`) | Diferente das outras IAs — poderia ser **geração por template** (reaproveitando a infra de PDF da Etapa 6), não depende de LLM para uma primeira versão útil | Nenhuma para uma v1 por template; LLM real é opcional | Médio | Médio-alto (valor jurídico direto) |

## Prioridade Baixa

| Módulo | Utilidade | Dependências | Esforço | Impacto |
|---|---|---|---|---|
| **Férias** (`/ferias`) | Controle de férias da equipe (RH) | Nova tabela + fluxo de aprovação | Médio | Baixo-médio (não afeta o core jurídico/comercial) |
| **Folgas** (`/folgas`) | Idem, mais simples (sem aprovação formal tipicamente) | Nova tabela | Baixo | Baixo |
| **Status** (`/config-status`) | Hoje os estágios de pipeline são enums fixos no código (`PIPELINE_STAGES`, `SM_ALL_STAGES`), não dados configuráveis — tornar isso editável pelo admin é uma mudança de arquitetura (schema + toda a UI de Kanban que assume os valores fixos), não um CRUD simples | Redesenho de `pipeline_stage` de enum para tabela | Alto | Baixo-médio a curto prazo (funciona bem como está) |
| **APIs** (`/config-apis`) | Gestão de chaves de API de terceiros direto na UI | Precisa de decisão de segurança primeiro: não dá pra guardar segredo em coluna legível por qualquer staff autenticado sem criptografia ou Vault | Médio (mas com pré-requisito de design de segurança) | Baixo até haver integrações reais que precisem disso |
| **Integrações** (`/config-integracoes`) | Painel central para WhatsApp/Advbox/Meta/Google — é essencialmente uma tela de status para integrações que **ainda são arquitetura, não conexões reais** (Etapas 6-8) | Depende das integrações reais existirem primeiro | Baixo (UI simples), mas prematuro | Baixo até as integrações reais existirem |
| **Meta Ads** (`/meta-ads`) | Métricas de campanhas do Meta Ads | **Credenciais da Meta Marketing API** — mesma categoria de bloqueio que WhatsApp/Advbox (Etapas 7/8) | — | — |
| **Google Ads** (`/google-ads`) | Métricas de campanhas do Google Ads | **Credenciais da Google Ads API** — idem | — | — |
| **Análise de CNIS** (`/ia-cnis`) | Extrair dados de um PDF de CNIS automaticamente | OCR/parsing de PDF + provider de IA real (não o motor de regras) | — | — |
| **Jurisprudência IA** (`/ia-jurisprudencia`) | Busca de jurisprudência relevante | API de base jurídica (JusBrasil, etc.) ou LLM com web search — nenhuma credencial disponível | — | — |
| **Resumo de Processos** (`/ia-resumo`) | Resumir automaticamente um processo/caso | LLM real (a Fase 7 anterior só cobre triagem de viabilidade por regras, não resumo de texto livre) | — | — |

## Como usar esta tabela
Prioridade Alta = construa primeiro (baixo risco, alto retorno, sem dependência externa). Prioridade Média = bom retorno mas menos urgente ou com mais reuso disponível (vários já têm a lógica pronta no Dashboard, só falta a tela dedicada). Prioridade Baixa = ou depende de decisão/credencial externa que não tenho, ou tem valor operacional menor para um escritório do porte da Raissa Advocacia hoje.
