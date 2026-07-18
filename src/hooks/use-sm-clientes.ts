/**
 * @deprecated Use useCasosSm from @/hooks/use-casos-sm instead.
 * This hook is kept for backward compatibility and now reads from "casos_salario_maternidade".
 */
import { useCasosSm, useCasoSmDetail } from "@/hooks/use-casos-sm";
import type { CasoSalarioMaternidade } from "@/lib/types";
import type { SmCliente, SmHistorico, SmDocumento } from "@/lib/sm-types";

export function useSmClientes() {
  const { casos, loading, create, update, updateStage, refetch } = useCasosSm();

  // Map CasoSalarioMaternidade → SmCliente-compatible shape
  const clientes: SmCliente[] = casos.map((c) => ({
    id: c.id,
    user_id: c.user_id,
    nome: c.cliente?.nome ?? "",
    cpf: c.cliente?.cpf ?? null,
    telefone: c.cliente?.telefone ?? null,
    whatsapp: c.cliente?.whatsapp ?? null,
    endereco: c.cliente?.endereco ?? null,
    cidade: c.cliente?.cidade ?? null,
    estado: c.cliente?.estado ?? null,
    email: c.cliente?.email ?? null,
    categoria_segurada: c.categoria_segurada,
    dpp: c.dpp,
    data_parto: c.data_parto,
    qualidade_segurada: c.qualidade_segurada,
    ultima_contribuicao: c.ultima_contribuicao,
    contribuicao_direito: c.contribuicao_direito,
    periodo_graca: c.periodo_graca,
    gps_complementar: c.gps_complementar,
    num_contribuicoes_validas: c.num_contribuicoes_validas,
    tese: c.tese,
    viabilidade: c.viabilidade,
    risco: c.risco,
    observacoes_juridicas: c.observacoes_juridicas,
    estrategia_administrativa: c.estrategia_administrativa,
    estrategia_judicial: c.estrategia_judicial,
    numero_protocolo: c.numero_protocolo,
    data_protocolo: c.data_protocolo,
    status_inss: c.status_inss,
    exigencias: c.exigencias,
    prazo_exigencia: c.prazo_exigencia,
    resultado_administrativo: c.resultado_administrativo,
    processo_judicial: c.processo_judicial,
    fase_judicial: c.fase_judicial,
    sentenca: c.sentenca,
    recurso_judicial: c.recurso_judicial,
    implantacao_judicial: c.implantacao_judicial,
    rpv: c.rpv,
    valor_honorarios: 0,
    valor_faturamento: 0,
    valor_pagamentos: 0,
    status_financeiro: "pendente",
    origem: c.cliente?.origem ?? null,
    campanha: c.cliente?.campanha ?? null,
    responsavel: c.responsavel,
    vendedora: c.vendedora,
    pipeline_stage: c.pipeline_stage,
    pipeline_order: c.pipeline_order,
    prioridade: c.prioridade,
    tags: c.tags,
    observacoes: c.observacoes,
    data_entrada: c.data_entrada,
    data_fechamento: c.data_fechamento,
    data_protocolo_ts: c.data_protocolo_ts,
    data_faturamento: c.data_faturamento,
    data_concessao: c.data_concessao,
    created_at: c.created_at,
    updated_at: c.updated_at,
  }));

  return {
    clientes,
    loading,
    create: async (data: Record<string, unknown>) => {
      // For backward compat, create both a cliente and a caso
      // This will be refactored in the UI later
      await create((data.cliente_id as string) ?? "", data);
    },
    update: async (id: string, data: Partial<SmCliente>) => {
      await update(id, data as Partial<CasoSalarioMaternidade>);
    },
    updateStage: async (id: string, stage: string) => {
      const caso = casos.find((c) => c.id === id);
      await updateStage(id, stage, caso?.cliente_id ?? "");
    },
    refetch,
  };
}

export function useSmClienteDetail(clienteId: string | null) {
  // Find the caso's cliente_id from the caso id
  const { historico, addHistorico, refetch } = useCasoSmDetail(clienteId, clienteId);

  const mappedHistorico: SmHistorico[] = historico.map((h) => ({
    id: h.id,
    cliente_id: h.cliente_id,
    user_id: h.user_id,
    tipo: h.tipo,
    descricao: h.descricao,
    dados: h.dados,
    created_at: h.created_at,
  }));

  return {
    historico: mappedHistorico,
    documentos: [] as SmDocumento[],
    addHistorico,
    refetch,
  };
}
