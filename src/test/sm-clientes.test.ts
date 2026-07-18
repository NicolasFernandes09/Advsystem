import { describe, it, expect } from "vitest";
import { splitSmClienteUpdate } from "@/routes/_authenticated/sm-clientes";

// Este teste cobre o bug crítico corrigido na 1ª auditoria (F1): salvar
// qualquer aba da ficha SM enviava campos de `clientes` e campos
// financeiros fantasmas direto para `casos_salario_maternidade.update()`,
// que o PostgREST rejeitava por coluna inexistente. splitSmClienteUpdate é
// o que evita a regressão.
describe("splitSmClienteUpdate", () => {
  it("separa campos de clientes dos campos de casos_salario_maternidade", () => {
    const { clienteFields, casoFields } = splitSmClienteUpdate({
      nome: "Maria",
      cpf: "111.444.777-35",
      telefone: "11988887777",
      tese: "SM Rural",
      pipeline_stage: "protocolo_realizado",
    });

    expect(clienteFields).toEqual({
      nome: "Maria",
      cpf: "111.444.777-35",
      telefone: "11988887777",
    });
    expect(casoFields).toEqual({ tese: "SM Rural", pipeline_stage: "protocolo_realizado" });
  });

  it("descarta campos financeiros fantasmas (não existem em nenhuma tabela editável)", () => {
    const { clienteFields, casoFields } = splitSmClienteUpdate({
      valor_honorarios: 500,
      valor_faturamento: 500,
      valor_pagamentos: 0,
      status_financeiro: "pendente",
    });

    expect(clienteFields).toEqual({});
    expect(casoFields).toEqual({});
  });

  it("descarta campos somente-leitura (id, timestamps)", () => {
    const { clienteFields, casoFields } = splitSmClienteUpdate({
      id: "abc",
      created_at: "2026-01-01",
      updated_at: "2026-01-01",
      data_entrada: "2026-01-01",
      user_id: "u1",
    });

    expect(clienteFields).toEqual({});
    expect(casoFields).toEqual({});
  });
});
