import { describe, it, expect } from "vitest";
import { gerarContratoPdf, nomeArquivoContrato } from "./contrato-pdf";
import type { Cliente } from "./types";

const clienteBase: Cliente = {
  id: "1",
  user_id: "u1",
  advbox_cliente_id: null,
  nome: "Maria da Silva",
  cpf: "111.444.777-35",
  telefone: null,
  whatsapp: "11988887777",
  email: null,
  endereco: "Rua das Flores, 123",
  cidade: "São Paulo",
  estado: "SP",
  origem: null,
  campanha: null,
  responsavel: null,
  temperatura: null,
  pipeline_stage: "lead_novo",
  pipeline_order: 0,
  prioridade: "media",
  score: 0,
  chance_fechamento: 0,
  cpl: null,
  tags: [],
  observacoes: null,
  data_entrada: "2026-01-01T00:00:00.000Z",
  created_at: "2026-01-01T00:00:00.000Z",
  updated_at: "2026-01-01T00:00:00.000Z",
};

describe("nomeArquivoContrato", () => {
  it("remove acentos e espaços, gerando um slug seguro para nome de arquivo", () => {
    expect(nomeArquivoContrato(clienteBase, "honorarios")).toBe("honorarios-maria-da-silva.pdf");
  });

  it("lida com nomes com caracteres especiais múltiplos", () => {
    const cliente = { ...clienteBase, nome: "João Ção D'Ávila-Núñez" };
    const filename = nomeArquivoContrato(cliente, "procuracao");
    expect(filename).toMatch(/^procuracao-[a-z0-9-]+\.pdf$/);
    expect(filename).not.toMatch(/[ãçõáíóú]/);
  });
});

describe("gerarContratoPdf", () => {
  it("gera bytes de um PDF válido (assinatura %PDF no início do arquivo)", async () => {
    const bytes = await gerarContratoPdf(clienteBase, "honorarios");
    expect(bytes.length).toBeGreaterThan(0);
    const header = new TextDecoder().decode(bytes.slice(0, 5));
    expect(header).toBe("%PDF-");
  });

  it("aceita um modelo dinâmico (nome + cláusulas com placeholders) sem quebrar", async () => {
    const bytes = await gerarContratoPdf(clienteBase, "honorarios", {
      nome: "Contrato Modelo Especial",
      corpoClausulas:
        "O(a) contratante {{cliente_nome}}, CPF {{cliente_cpf}}, residente em {{cliente_endereco}}, " +
        "contrata os serviços em {{data}}.",
    });
    expect(bytes.length).toBeGreaterThan(0);
    const header = new TextDecoder().decode(bytes.slice(0, 5));
    expect(header).toBe("%PDF-");
  });

  it("gera um PDF maior quando o modelo tem cláusulas mais longas (confirma que o corpo entrou no PDF)", async () => {
    const bytesSemTemplate = await gerarContratoPdf(clienteBase, "outro");
    const bytesComTemplate = await gerarContratoPdf(clienteBase, "outro", {
      nome: "Modelo Longo",
      corpoClausulas: Array.from(
        { length: 10 },
        (_, i) =>
          `Cláusula ${i + 1}. Texto de exemplo bem detalhado para esta cláusula específica.`,
      ).join("\n\n"),
    });
    expect(bytesComTemplate.length).toBeGreaterThan(bytesSemTemplate.length);
  });
});
