# Relatório — Evolução da Arquitetura WhatsApp (Etapa 7)

## Decisão confirmada
Você optou por **manter só arquitetura** (sem credenciais de WhatsApp Cloud API/Twilio/Z-API disponíveis). Esta etapa evolui a arquitetura existente (fila em `public.mensagens`, `WhatsappProvider` desacoplado) sem tentar simular um envio real — continuo sem fazer nenhuma chamada HTTP para qualquer provedor.

## O que foi adicionado

### Banco
`supabase/migrations/20260718140000_mensagens_reenvio.sql`: colunas `tentativas` (INTEGER, default 0) e `ultima_tentativa_em` (TIMESTAMPTZ) em `public.mensagens`, mais um índice composto `(cliente_id, status)`.

### Fila / reenvio
`src/hooks/use-mensagens.ts` ganhou a mutação `reenviar(mensagem)` — pega uma mensagem com `status = 'erro'`, incrementa `tentativas`, marca `ultima_tentativa_em` e volta o status para `fila`. Continua sendo **só um reset de estado no banco**, não um reenvio de verdade — mas é a peça que faltava para o operador do escritório poder agir quando (no futuro, com um provider real) uma mensagem falhar.

### Central de Mensagens (`/notificacoes`)
A rota `/notificacoes` era um placeholder (`ModulePage`) e virou uma tela real: lista a fila de mensagens (todas, não só de um cliente), mostra status (Na fila / Enviado / Erro) com contagem de tentativas e detalhe do erro quando houver, e o botão "Reenviar" para itens com erro. Escolhi essa rota porque "central de notificações" já era exatamente o conceito certo — não criei rota nova (evita a cirurgia manual em `routeTree.gen.ts` necessária quando o Node do projeto não roda o codegen automático).

### Integração com os módulos pedidos
- **Documentos** (`src/hooks/use-documentos.ts`): quando o status de um documento muda para `rejeitado`, o sistema enfileira automaticamente um aviso ao cliente pedindo reenvio (via `whatsappProvider.enviar`). Falha ao enfileirar não desfaz a mudança de status (a operação principal não deve depender da fila).
- **Contratos** (`src/hooks/use-contratos.ts`): quando o status muda para `enviado`, enfileira um aviso pedindo para o cliente conferir e assinar.
- **Follow-up** (`/followup`): além do link `wa.me` já existente (abre o WhatsApp Web/App manualmente), agora há um botão "Enfileirar" que joga a mensagem/roteiro do follow-up na fila de `mensagens` — dá pra registrar a intenção de contato mesmo sem enviar de verdade.
- **CRM**: interpretei como coberto pelo Follow-up, que é o mecanismo de contato do CRM comercial — não adicionei um gatilho automático em toda mudança de `pipeline_stage` dos clientes porque isso dispararia mensagens em momentos que ninguém pediu (ex: um simples reordenar de Kanban), o que seria um comportamento surpreendente/indesejado, não uma integração útil.

## O que continua exatamente igual
`src/services/whatsapp/queue-provider.ts` continua só fazendo `INSERT` em `mensagens` com `status = 'fila'`. Nenhuma linha de código faz uma requisição HTTP para qualquer API de WhatsApp.

## Quando você tiver credenciais
1. Escolher o provedor (WhatsApp Cloud API é gratuita até um volume mensal, mas exige conta Meta Business verificada; Twilio e Z-API são pagos e mais simples de configurar).
2. Implementar um novo arquivo em `src/services/whatsapp/` (ex: `cloud-api-provider.ts`) satisfazendo a interface `WhatsappProvider` — o método `enviar()` faria a chamada HTTP real e gravaria o resultado em `mensagens` (`status: 'enviado'` ou `'erro'` + `erro_detalhe`).
3. Trocar a constante `whatsappProvider` em `src/services/whatsapp/index.ts` para a nova implementação — nenhum outro arquivo do projeto precisa mudar (é exatamente o ponto de extensão que essa arquitetura foi desenhada para oferecer).
4. Colocar o token/credenciais como variável de ambiente (nunca hardcoded) e usar `client.server.ts`/uma server function do TanStack Start para não expor a chave no navegador — hoje `queue-provider.ts` roda no cliente porque só grava no Supabase (protegido por RLS), mas uma chamada real a uma API de terceiro com credencial secreta **precisa** rodar no servidor.
