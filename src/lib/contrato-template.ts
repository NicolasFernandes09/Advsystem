import type { Cliente } from "@/lib/types";

/**
 * Fase 4 — "geração automática" de contrato. Isto NÃO gera um PDF binário
 * (nenhuma lib de PDF está instalada no projeto) — gera um HTML de
 * impressão com os dados do cliente já preenchidos; o usuário usa
 * Ctrl+P / "Salvar como PDF" do navegador. Documentado como limitação
 * conhecida no relatório final — trocar por geração de PDF real (ex:
 * pdf-lib / um serviço de template) é um passo futuro direto, já que os
 * dados preenchidos já vêm daqui.
 */
export function gerarContratoHtml(cliente: Cliente, tipoContrato: string): string {
  const hoje = new Date().toLocaleDateString("pt-BR");
  const endereco =
    [cliente.endereco, cliente.cidade, cliente.estado].filter(Boolean).join(", ") ||
    "________________________";

  return `<!doctype html>
<html lang="pt-BR">
<head>
<meta charset="utf-8" />
<title>Contrato — ${cliente.nome}</title>
<style>
  body { font-family: Georgia, serif; max-width: 720px; margin: 48px auto; line-height: 1.6; color: #1a1816; }
  h1 { font-size: 18px; text-align: center; text-transform: uppercase; letter-spacing: 0.05em; }
  .campo { margin: 4px 0; }
  .assinatura { margin-top: 96px; text-align: center; }
  .linha { border-top: 1px solid #1a1816; width: 320px; margin: 0 auto 6px; }
</style>
</head>
<body>
  <h1>Contrato de ${tipoContrato === "honorarios" ? "Honorários Advocatícios" : tipoContrato}</h1>
  <p>Pelo presente instrumento particular, de um lado <strong>Raissa dos Reis Tavares Advocacia</strong>,
  e de outro lado o(a) contratante abaixo qualificado(a):</p>
  <p class="campo"><strong>Nome:</strong> ${cliente.nome}</p>
  <p class="campo"><strong>CPF:</strong> ${cliente.cpf ?? "________________________"}</p>
  <p class="campo"><strong>Endereço:</strong> ${endereco}</p>
  <p class="campo"><strong>Telefone/WhatsApp:</strong> ${cliente.whatsapp ?? cliente.telefone ?? "________________________"}</p>
  <p>Têm entre si justo e contratado os serviços advocatícios relativos ao caso de
  Salário-Maternidade, nos termos e condições a serem detalhados neste instrumento.</p>
  <p>[ Corpo do contrato — cláusulas a inserir conforme modelo do escritório ]</p>
  <p>Local e data: Assinado eletronicamente em ${hoje}.</p>
  <div class="assinatura">
    <div class="linha"></div>
    <p>${cliente.nome}</p>
  </div>
</body>
</html>`;
}

export function abrirContratoParaImpressao(cliente: Cliente, tipoContrato: string) {
  const html = gerarContratoHtml(cliente, tipoContrato);
  const win = window.open("", "_blank");
  if (!win) return;
  win.document.write(html);
  win.document.close();
}
