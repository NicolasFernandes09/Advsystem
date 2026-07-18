import { createFileRoute } from "@tanstack/react-router";
import { SmDashboard } from "@/components/sm/sm-dashboard";
import { useCasosSm } from "@/hooks/use-casos-sm";
import type { SmCliente } from "@/lib/sm-types";
import type { CasoSalarioMaternidade } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/sm-dashboard")({
  component: SmDashboardPage,
});

function mapToSmCliente(c: CasoSalarioMaternidade): SmCliente {
  return {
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
  };
}

function SmDashboardPage() {
  const { casos, loading } = useCasosSm();
  if (loading)
    return (
      <div className="flex items-center justify-center flex-1 p-10">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <SmDashboard clientes={casos.map(mapToSmCliente)} />
    </div>
  );
}
