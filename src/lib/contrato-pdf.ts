import { PDFDocument, StandardFonts, rgb } from "pdf-lib";
import type { Cliente } from "@/lib/types";

const TIPO_LABEL: Record<string, string> = {
  honorarios: "Contrato de Honorários Advocatícios",
  procuracao: "Procuração Ad Judicia",
  outro: "Contrato",
};

export interface ContratoTemplateInput {
  nome: string;
  corpoClausulas: string;
}

// Placeholders reconhecidos no corpo do modelo (contrato_templates.corpo_clausulas).
function interpolarTemplate(corpo: string, cliente: Cliente): string {
  const endereco = [cliente.endereco, cliente.cidade, cliente.estado].filter(Boolean).join(", ");
  return corpo
    .replaceAll("{{cliente_nome}}", cliente.nome)
    .replaceAll("{{cliente_cpf}}", cliente.cpf ?? "________________________")
    .replaceAll("{{cliente_endereco}}", endereco || "________________________")
    .replaceAll(
      "{{cliente_telefone}}",
      cliente.whatsapp ?? cliente.telefone ?? "________________________",
    )
    .replaceAll("{{data}}", new Date().toLocaleDateString("pt-BR"));
}

/**
 * Fase 4 (Etapa 6) — geração real de PDF via pdf-lib (biblioteca pura
 * JavaScript, roda no navegador, sem dependência de servidor/binário
 * nativo — por isso foi a escolha entre as opções sugeridas). Substitui a
 * versão anterior que só gerava HTML de impressão.
 *
 * Fase 2.4 — aceita um modelo dinâmico (contrato_templates, versionado) para
 * o título e o corpo das cláusulas; quando a categoria não tem nenhuma
 * versão ativa configurada, cai para o texto genérico fixo de sempre.
 */
export async function gerarContratoPdf(
  cliente: Cliente,
  tipoContrato: string,
  template?: ContratoTemplateInput | null,
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const page = doc.addPage([595.28, 841.89]); // A4
  const font = await doc.embedFont(StandardFonts.Helvetica);
  const fontBold = await doc.embedFont(StandardFonts.HelveticaBold);

  const margin = 56;
  let y = 841.89 - margin;
  const lineHeight = 16;
  const ink = rgb(0.1, 0.09, 0.08);

  function draw(text: string, opts: { bold?: boolean; size?: number; gap?: number } = {}) {
    const size = opts.size ?? 11;
    page.drawText(text, { x: margin, y, size, font: opts.bold ? fontBold : font, color: ink });
    y -= opts.gap ?? lineHeight;
  }

  function wrap(text: string, maxChars = 92) {
    const words = text.split(" ");
    let line = "";
    for (const w of words) {
      if ((line + " " + w).trim().length > maxChars) {
        draw(line.trim());
        line = w;
      } else {
        line += " " + w;
      }
    }
    if (line.trim()) draw(line.trim());
  }

  const titulo = template?.nome || TIPO_LABEL[tipoContrato] || `Contrato — ${tipoContrato}`;
  draw(titulo.toUpperCase(), { bold: true, size: 14, gap: 28 });

  draw("Raissa dos Reis Tavares Advocacia", { bold: true, gap: 20 });

  wrap(
    "Pelo presente instrumento particular, de um lado o escritório supracitado, e de outro lado " +
      "o(a) contratante abaixo qualificado(a), têm entre si justo e contratado os serviços " +
      "advocatícios relativos ao caso de Salário-Maternidade, nos termos e condições a seguir.",
  );
  y -= 8;

  draw("DADOS DO(A) CONTRATANTE", { bold: true, gap: 20 });
  draw(`Nome: ${cliente.nome}`);
  draw(`CPF: ${cliente.cpf ?? "________________________"}`);
  const endereco = [cliente.endereco, cliente.cidade, cliente.estado].filter(Boolean).join(", ");
  draw(`Endereço: ${endereco || "________________________"}`);
  draw(`Telefone/WhatsApp: ${cliente.whatsapp ?? cliente.telefone ?? "________________________"}`, {
    gap: 28,
  });

  draw("CLÁUSULAS", { bold: true, gap: 20 });
  if (template?.corpoClausulas) {
    const corpo = interpolarTemplate(template.corpoClausulas, cliente);
    for (const paragrafo of corpo.split(/\n+/).filter((p) => p.trim())) {
      wrap(paragrafo.trim());
      y -= 6;
    }
  } else {
    wrap(
      "[ Corpo do contrato — cláusulas a inserir conforme modelo do escritório para " +
        titulo.toLowerCase() +
        ". ]",
    );
  }
  y -= 40;

  const hoje = new Date().toLocaleDateString("pt-BR");
  draw(`Local e data: Assinado eletronicamente em ${hoje}.`, { gap: 64 });

  const centerX = 595.28 / 2;
  page.drawLine({
    start: { x: centerX - 120, y },
    end: { x: centerX + 120, y },
    thickness: 1,
    color: ink,
  });
  y -= 14;
  page.drawText(cliente.nome, {
    x: centerX - font.widthOfTextAtSize(cliente.nome, 10) / 2,
    y,
    size: 10,
    font,
    color: ink,
  });

  return doc.save();
}

const ACCENT_MAP: Record<string, string> = {
  á: "a",
  à: "a",
  ã: "a",
  â: "a",
  ä: "a",
  é: "e",
  è: "e",
  ê: "e",
  ë: "e",
  í: "i",
  ì: "i",
  î: "i",
  ï: "i",
  ó: "o",
  ò: "o",
  õ: "o",
  ô: "o",
  ö: "o",
  ú: "u",
  ù: "u",
  û: "u",
  ü: "u",
  ç: "c",
  ñ: "n",
};

function removerAcentos(text: string): string {
  return text
    .toLowerCase()
    .split("")
    .map((ch) => ACCENT_MAP[ch] ?? ch)
    .join("");
}

export function nomeArquivoContrato(cliente: Cliente, tipoContrato: string): string {
  const slug = removerAcentos(cliente.nome)
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${tipoContrato}-${slug || "contrato"}.pdf`;
}

/** Dispara o download do PDF direto no navegador (sem passar pelo Storage). */
export function baixarPdf(bytes: Uint8Array, filename: string) {
  // Cast pontual: TS 5.7+ tornou Uint8Array genérico sobre ArrayBufferLike,
  // mas o lib.dom.d.ts do BlobPart ainda espera ArrayBufferView<ArrayBuffer>
  // especificamente — friction de versão entre libs, não um bug real (bytes
  // é um BlobPart válido em runtime).
  const blob = new Blob([bytes as unknown as BlobPart], { type: "application/pdf" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
