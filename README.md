# Legal Hub Pro

Sistema interno de gestão para a **Raissa dos Reis Tavares Advocacia**, escritório especializado em Salário-Maternidade. Cobre o fluxo completo do escritório — captação de lead, qualificação, contrato, montagem processual, protocolo, acompanhamento administrativo/judicial, faturamento e pós-venda — em um único CRM jurídico-comercial.

> Status atual de prontidão para produção, achados de segurança/performance e o que ainda falta: ver `RELATORIO_FINAL_FASE5.md`, `AUDITORIA_FINAL_PRODUCAO.md` e `ENTREGA_FINAL.md`. Este README é sobre como rodar e operar o sistema, não sobre o veredito de produção.

## Principais módulos

| Módulo | O que faz |
|---|---|
| **CRM Comercial** | Pipeline Kanban de leads, recuperação de leads parados, dashboard comercial (funil, origem, campanha) |
| **CRM Jurídico / Salário-Maternidade** | Pipeline completo do caso previdenciário — qualificação, viabilidade, protocolo, análise INSS, exigência, recurso, judicial, concessão, pós-venda |
| **Dashboard Executivo** | KPIs consolidados: conversão, concessão, faturamento, judicializados, arquivados, SLA de exigências, tempo médio por etapa e por colaborador, produtividade da equipe |
| **Documentos** | Checklist de documentos obrigatórios por caso, upload/download via Supabase Storage |
| **Agenda** | Compromissos, prazos e audiências — visões Mês/Semana/Dia, filtros, recorrência, lembrete visual |
| **Contratos** | Geração de PDF real (não HTML), modelos dinâmicos versionados por categoria |
| **Follow-up** | Fila de contatos agendados (WhatsApp/ligação/e-mail) |
| **Tarefas** | Gestão de tarefas internas — responsável, prazo, prioridade, status |
| **Gestão de Usuários** | Convite, bloqueio/desbloqueio, redefinição de senha, papéis (RBAC) |
| **Atividades Recentes** | Feed consolidado de auditoria — alterações técnicas, movimentações de negócio, acessos |
| **IA Jurídica** | Triagem de viabilidade por motor de regras determinístico (não depende de LLM) |
| **Integrações (WhatsApp/Advbox)** | Arquitetura pronta (fila, mapeamento, providers) — sem envio/conexão real por decisão de escopo, ver `ADVBOX_REPORT.md`/`WHATSAPP_REPORT.md` |

## Tecnologias

- **React 19** + **TypeScript**
- **TanStack Router** + **TanStack Start** (SSR, file-based routing, server functions)
- **TanStack Query** (cache/estado assíncrono — 100% dos hooks que falam com o Supabase)
- **Supabase** (Postgres + Auth + Storage, com Row-Level Security em todas as tabelas)
- **Cloudflare Workers** (deploy)
- **Vite 7** (build)
- **Vitest** (testes)
- **Tailwind CSS** + **Radix UI** (`shadcn/ui`)
- **pdf-lib** (geração de PDF real, client-side)
- **Zod** (validação)

## Instalação

Requer Node **≥ 20.19 ou ≥ 22.12** (o toolchain usa `require(esm)` síncrono — versões mais antigas quebram o build; ver `NODE22_REPORT.md`).

```bash
npm install
```

## Configuração

Copie `.env.example` para `.env` e preencha com os valores do seu projeto Supabase (**Settings → API** no painel):

```bash
cp .env.example .env
```

## Variáveis de ambiente

| Variável | Uso |
|---|---|
| `VITE_SUPABASE_URL` | Cliente (navegador) — build-time |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Cliente (navegador) — build-time |
| `SUPABASE_URL` | Server functions / SSR — runtime |
| `SUPABASE_PUBLISHABLE_KEY` | Server functions / SSR — runtime |
| `SUPABASE_SERVICE_ROLE_KEY` | Só em `src/lib/admin-users.ts` (operações admin) — **nunca** exponha no cliente |

Detalhe completo de onde cada uma é lida e quando é necessária: `DEPLOY.md`.

## Execução local

```bash
npm run dev
```

## Testes

```bash
npm run test        # roda uma vez
npm run test:watch  # modo watch
npm run test:ui     # UI do Vitest
```

## Build

```bash
npm run typecheck   # tsc --noEmit
npm run lint        # eslint
npm run build       # vite build
```

## Deploy

Passo a passo completo (Supabase, Cloudflare Workers, GitHub Actions, secrets, rollback, homologação): **`DEPLOY.md`**. Ordem e riscos de cada migration: **`MIGRATION_RUNBOOK.md`**.

## Estrutura de pastas

```
src/
├── components/       # Componentes de UI, organizados por módulo (crm/, sm/, agenda/, contratos/...)
│   └── ui/           # Componentes base (shadcn/ui)
├── hooks/            # Um hook por entidade, todos em TanStack Query (use-clientes.ts, use-tarefas.ts...)
├── integrations/
│   └── supabase/     # Clientes Supabase (browser, server, admin) + tipos gerados
├── lib/               # Lógica pura e reutilizável (validadores, geração de PDF, regras de negócio testáveis)
├── routes/
│   ├── _authenticated/  # Rotas atrás do login (54 arquivos — ver PLACEHOLDERS_REPORT.md para quais são reais vs. em construção)
│   ├── login.tsx
│   └── reset-password.tsx
├── services/          # Integrações externas isoladas por domínio (advbox/, whatsapp/, ia-juridica/)
├── test/              # Testes que não ficam colocados junto do arquivo fonte
└── start.ts           # Registro do middleware global de autenticação das server functions

supabase/
└── migrations/        # 22 arquivos SQL, aplicados em ordem pelo nome (timestamp no prefixo)
```

Hooks e componentes seguem o mesmo padrão em todo o projeto: hook busca/muta dado via TanStack Query, componente só renderiza — regra de negócio que precisa ser testável isoladamente vive em `src/lib/`.

## Fluxo operacional do escritório

```
Lead (CRM Comercial)
  → Qualificação / Viabilidade
    → Contrato (modelo dinâmico, PDF real)
      → Documentos (checklist obrigatório)
        → Caso Salário-Maternidade (pipeline jurídico)
          → Protocolo administrativo → Análise INSS → (Exigência | Recurso)
            → Concedido | Indeferido
              → [se judicializado] Inicial → Sentença → Recurso → Cumprimento
                → Implantação → Pagamento → Honorários
                  → Pós-venda (satisfação / indicação)
```

Cada etapa gera entrada em `historico_operacional` (linha do tempo de negócio) e, para as tabelas mais sensíveis, em `audit_log` (auditoria técnica) — ambos consolidados em **Atividades Recentes**.

## Roadmap futuro

Classificação completa de prioridade dos módulos ainda não construídos (23 de 54 rotas): `PLACEHOLDERS_REPORT.md`. Os itens de maior retorno/menor esforço hoje são extrações do que o Dashboard já calcula (Funil, Ranking, ROI, Leads por Origem) — o resto depende de decisão de produto (Comissões, Metas) ou de credencial externa que o projeto não tem (WhatsApp/Advbox reais, IA por LLM para CNIS/jurisprudência/petições).

## Licença

Proprietário — uso interno da Raissa dos Reis Tavares Advocacia. Não distribuído publicamente.
