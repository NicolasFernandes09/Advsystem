# Relatório — PDF Real (Etapa 6)

## Tecnologia escolhida
**`pdf-lib`** (nova dependência, `npm install pdf-lib`). Motivo: gera PDF binário real inteiramente no navegador (sem servidor, sem binário nativo, sem dependência de Node específico), API simples de desenho de texto/linha, e é a opção mais leve das sugeridas (`react-pdf` exigiria reescrever o layout em JSX; um serviço externo exigiria credenciais que não tenho, mesma lógica das Etapas 7/8).

## O que foi substituído
`src/lib/contrato-template.ts` (gerava uma string HTML e abria em `window.open` para impressão manual) foi **removido** e substituído por `src/lib/contrato-pdf.ts`:

- `gerarContratoPdf(cliente, tipoContrato) → Promise<Uint8Array>` — monta o PDF (A4, cabeçalho, dados do contratante, cláusulas placeholder, linha de assinatura) usando as fontes padrão do PDF (Helvetica/Helvetica-Bold, sem precisar embutir arquivo de fonte).
- `nomeArquivoContrato(cliente, tipoContrato)` — nome de arquivo seguro (sem acentos/espaços) para o PDF.
- `baixarPdf(bytes, filename)` — dispara o download direto no navegador via Blob + link temporário.

## Funcionalidades entregues (as três pedidas)
1. **Geração automática** — botão "Gerar PDF" em `/contratos` chama `gerarContratoPdf` com os dados reais do cliente já preenchidos.
2. **Download** — `baixarPdf` dispara o download local imediatamente após gerar.
3. **Armazenamento** — os mesmos bytes são enviados para o bucket `contratos` do Supabase Storage (reaproveitando a mutação `attachFile` do `useContratos`, que agora aceita `File | Blob`, não só `File` de upload manual) e `contratos.arquivo_pdf` é atualizado — o PDF gerado fica disponível depois via "Ver arquivo" (signed URL), igual a um anexo manual.

## Bug real encontrado e corrigido durante a implementação
Ao gerar o nome do arquivo, minha primeira tentativa usava `string.normalize("NFD")` + uma regex de intervalo Unicode para remover os acentos decompostos — o processo de geração de texto **corrompeu os bytes dessa regex silenciosamente** (caracteres de combinação Unicode reais acabaram gravados no arquivo em vez do texto `̀-ͯ` pretendido). Isso só apareceu porque rodei `tsc`/build depois — o arquivo compilava, mas a regex não faria o que o comentário dizia. Troquei por um mapa explícito de acentos portugueses (`á→a`, `ç→c`, etc.), que não depende de nenhuma sintaxe Unicode ambígua e é trivialmente auditável. Fica registrado aqui porque é exatamente o tipo de bug sutil que passa despercebido sem build/typecheck real — reforça o valor da Etapa 2/3.

## Limitações conhecidas
- **Sem seleção de cláusulas reais** — o corpo do contrato tem um placeholder `[ Corpo do contrato — cláusulas a inserir... ]`. Não tenho o texto jurídico padrão do escritório para os contratos de honorários/procuração; inserir isso é uma tarefa de conteúdo, não de engenharia — troque o texto fixo em `gerarContratoPdf` quando tiver o modelo definitivo.
- **Sem assinatura eletrônica** — o PDF gerado não tem nenhum mecanismo de assinatura (nem simples, nem via DocuSign/Clicksign/etc.). O fluxo de status (rascunho → enviado → assinado) continua sendo atualizado manualmente pelo usuário depois de coletar a assinatura por fora do sistema.
- **Uma página só** — não há paginação automática se o corpo do contrato crescer além de uma página A4 (o `wrap()` quebra linha, mas não quebra página). Aceitável para o placeholder atual; vira um problema real quando o texto jurídico completo for inserido.

## Validação
`tsc --noEmit` limpo, `eslint` limpo, `npm run build` completo com Node 22 — confirmado que o novo código compila e empacota corretamente (não testável em runtime de navegador real neste ambiente, ver `PRODUCAO_FINAL.md`).
