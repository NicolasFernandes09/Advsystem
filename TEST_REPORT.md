# Relatório — Testes (Etapa 9)

## Ferramenta escolhida
**Vitest** (não havia nenhum test runner no projeto). Motivo: integra nativamente com Vite/`vite-tsconfig-paths` (já usado no projeto para o alias `@/`), API compatível com Jest (curva de aprendizado baixa), e não exige configuração adicional de transformador TypeScript.

Config em `vitest.config.ts`, **separado** de `vite.config.ts` de propósito — o `vite.config.ts` do projeto usa `@lovable.dev/vite-tanstack-config` (TanStack Start + Cloudflare + codegen de rotas), que é overhead desnecessário para testar funções puras e adiciona uma dependência do toolchain de build a algo que devia ser independente dele.

Scripts novos em `package.json`: `test` (roda uma vez, usado em CI), `test:watch`, `test:ui`, e também `typecheck` (`tsc --noEmit`) que não existia como script formal apesar de ser meu principal instrumento de validação nas rodadas anteriores.

## Testes escritos — 30 testes, 4 arquivos, 100% passando

### Unitários
- **`src/lib/validators.test.ts`** (13 testes) — CPF (válido com/sem máscara, dígito verificador errado, todos os dígitos iguais, campo opcional vs. obrigatório), telefone (com/sem DDD, tamanho errado), e-mail, e o schema composto `clienteBaseSchema` via `validate()`.
- **`src/services/ia-juridica/rule-based-analyzer.test.ts`** (8 testes) — cobre as ramificações do motor de regras de viabilidade: dados insuficientes, CLT (sempre viável), contribuinte individual (carência cumprida/não cumprida, com o texto do déficit), desempregada dentro/fora do período de graça, rural, e uma categoria sem CNIS (confirma que o motor erra para o lado conservador — `inconclusivo`, nunca `nao_viavel` por falta de dado).
- **`src/lib/contrato-pdf.test.ts`** (3 testes) — geração de nome de arquivo sem acentos, e um teste real de que `gerarContratoPdf` produz bytes que começam com a assinatura `%PDF-` (ou seja, é um PDF válido de verdade, não só "não deu erro").

### Regressão
- **`src/routes/_authenticated/sm-clientes.test.ts`** (3 testes) — exercita `splitSmClienteUpdate`, a função que corrige o bug crítico F1 da primeira auditoria (salvar a ficha SM quebrava porque misturava campos de `clientes` com campos de `casos_salario_maternidade` e campos financeiros que não existem em nenhuma tabela). Exportei a função (só adicionei `export`, comportamento idêntico) para poder testá-la isoladamente. Esse teste existe especificamente para que, se alguém mexer nessa função no futuro sem perceber a fragilidade, o teste quebre antes de virar um bug em produção de novo.

## O que não foi testado (limitação real, não escolha)

**Testes de integração com Supabase real e testes E2E de fluxo completo (Lead → Contrato → Documentos → Análise → Protocolo → Faturamento) não foram escritos.** Dois motivos concretos:

1. **Integração com Supabase real** exigiria ou um projeto Supabase de teste (credenciais que não tenho) ou mockar `@supabase/supabase-js` de forma completa — mockar a fundo o client (`.from().select().eq().order().range()...`, encadeamento fluente) tem alto risco de o mock divergir do comportamento real e dar falsa confiança (exatamente o tipo de problema que você mencionou no histórico deste projeto — "testes com mock que passam e a migração quebra em produção"). Prefiro não escrever esse tipo de teste do que escrever um que mente.
2. **E2E de navegador** (clicar em botões reais, navegar entre páginas, ver o Kanban atualizar) exigiria Playwright ou Cypress — nenhum dos dois está instalado, e adicionar + configurar + escrever cenários reais é um projeto à parte, não algo para encaixar nesta rodada sem afetar a qualidade do resto.

Isso está registrado como pendência priorizada em `PRODUCAO_FINAL.md`.

## Validação
`npm run test` → 30/30 passando. `tsc --noEmit` limpo (test files incluídos no `tsconfig.json`). `eslint` limpo. `npm run build` continua passando — nada nos testes interfere no bundle de produção (vitest só roda via `vitest.config.ts`, nunca é importado pelo app).
