import { describe, it, expect } from "vitest";
import {
  cpfSchema,
  cpfRequiredSchema,
  telefoneSchema,
  emailSchema,
  clienteBaseSchema,
  validate,
} from "./validators";

describe("cpfSchema", () => {
  it("aceita um CPF válido com máscara", () => {
    expect(cpfSchema.safeParse("111.444.777-35").success).toBe(true);
  });

  it("aceita um CPF válido sem máscara", () => {
    expect(cpfSchema.safeParse("11144477735").success).toBe(true);
  });

  it("rejeita um CPF com dígito verificador errado", () => {
    expect(cpfSchema.safeParse("111.444.777-36").success).toBe(false);
  });

  it("rejeita todos os dígitos iguais", () => {
    expect(cpfSchema.safeParse("111.111.111-11").success).toBe(false);
  });

  it("aceita string vazia (CPF opcional)", () => {
    expect(cpfSchema.safeParse("").success).toBe(true);
  });

  it("cpfRequiredSchema rejeita string vazia", () => {
    expect(cpfRequiredSchema.safeParse("").success).toBe(false);
  });
});

describe("telefoneSchema", () => {
  it("aceita telefone com DDD + 9 dígitos (celular)", () => {
    expect(telefoneSchema.safeParse("(11) 98888-7777").success).toBe(true);
  });

  it("aceita telefone com DDD + 8 dígitos (fixo)", () => {
    expect(telefoneSchema.safeParse("11 3888-7777").success).toBe(true);
  });

  it("rejeita telefone sem DDD", () => {
    expect(telefoneSchema.safeParse("98888-7777").success).toBe(false);
  });

  it("rejeita telefone com dígitos demais", () => {
    expect(telefoneSchema.safeParse("11 999999999999").success).toBe(false);
  });
});

describe("emailSchema", () => {
  it("aceita e-mail válido", () => {
    expect(emailSchema.safeParse("cliente@exemplo.com").success).toBe(true);
  });

  it("rejeita e-mail sem @", () => {
    expect(emailSchema.safeParse("cliente-exemplo.com").success).toBe(false);
  });

  it("aceita string vazia (opcional)", () => {
    expect(emailSchema.safeParse("").success).toBe(true);
  });
});

describe("clienteBaseSchema + validate()", () => {
  it("aceita um cliente com só nome preenchido", () => {
    const result = validate(clienteBaseSchema, { nome: "Maria da Silva" });
    expect(result.valid).toBe(true);
  });

  it("rejeita nome vazio e devolve mensagem no campo certo", () => {
    const result = validate(clienteBaseSchema, { nome: "" });
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.nome).toBeDefined();
    }
  });

  it("rejeita CPF inválido mesmo com nome válido", () => {
    const result = validate(clienteBaseSchema, { nome: "Maria da Silva", cpf: "123.456.789-00" });
    expect(result.valid).toBe(false);
    if (!result.valid) {
      expect(result.errors.cpf).toBeDefined();
    }
  });
});
