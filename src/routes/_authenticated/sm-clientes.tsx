import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { SmPipeline } from "@/components/sm/sm-pipeline";
import { SmClienteFormDialog } from "@/components/sm/sm-cliente-form";
import { SmClienteDetail } from "@/components/sm/sm-cliente-detail";
import { useCasosSm, useCasoSmDetail } from "@/hooks/use-casos-sm";
import { useClientes } from "@/hooks/use-clientes";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import type { CasoSalarioMaternidade } from "@/lib/types";
import type { SmCliente, SmHistorico, SmDocumento } from "@/lib/sm-types";

export const Route = createFileRoute("/_authenticated/sm-clientes")({
  component: SmClientesPage,
});

// Map CasoSM to SmCliente for backward compat with existing SM components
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
    dpp: c.dpp, data_parto: c.data_parto,
    qualidade_segurada: c.qualidade_segurada,
    ultima_contribuicao: c.ultima_contribuicao,
    contribuicao_direito: c.contribuicao_direito,
    periodo_graca: c.periodo_graca,
    gps_complementar: c.gps_complementar,
    num_contribuicoes_validas: c.num_contribuicoes_validas,
    tese: c.tese, viabilidade: c.viabilidade, risco: c.risco,
    observacoes_juridicas: c.observacoes_juridicas,
    estrategia_administrativa: c.estrategia_administrativa,
    estrategia_judicial: c.estrategia_judicial,
    numero_protocolo: c.numero_protocolo, data_protocolo: c.data_protocolo,
    status_inss: c.status_inss, exigencias: c.exigencias,
    prazo_exigencia: c.prazo_exigencia,
    resultado_administrativo: c.resultado_administrativo,
    processo_judicial: c.processo_judicial, fase_judicial: c.fase_judicial,
    sentenca: c.sentenca, recurso_judicial: c.recurso_judicial,
    implantacao_judicial: c.implantacao_judicial, rpv: c.rpv,
    valor_honorarios: 0, valor_faturamento: 0, valor_pagamentos: 0,
    status_financeiro: "pendente",
    origem: c.cliente?.origem ?? null,
    campanha: c.cliente?.campanha ?? null,
    responsavel: c.responsavel, vendedora: c.vendedora,
    pipeline_stage: c.pipeline_stage, pipeline_order: c.pipeline_order,
    prioridade: c.prioridade, tags: c.tags, observacoes: c.observacoes,
    data_entrada: c.data_entrada, data_fechamento: c.data_fechamento,
    data_protocolo_ts: c.data_protocolo_ts, data_faturamento: c.data_faturamento,
    data_concessao: c.data_concessao,
    created_at: c.created_at, updated_at: c.updated_at,
  };
}

function SmClientesPage() {
  const { user } = useAuth();
  const { casos, loading, update, updateStage, refetch } = useCasosSm();
  const { refetch: refetchClientes } = useClientes();
  const [selected, setSelected] = useState<CasoSalarioMaternidade | null>(null);
  const [showForm, setShowForm] = useState(false);
  const { historico, addHistorico } = useCasoSmDetail(selected?.id ?? null, selected?.cliente_id ?? null);

  async function handleCreate(data: Record<string, unknown>) {
    if (!user) { toast.error("Sessão expirada"); return; }
    const clienteFields = {
      nome: data.nome, cpf: data.cpf || null, telefone: data.telefone || null,
      whatsapp: data.whatsapp || null, email: data.email || null,
      cidade: data.cidade || null, estado: data.estado || null,
      origem: data.origem || null, campanha: data.campanha || null,
      responsavel: data.responsavel || null,
      user_id: user.id, pipeline_stage: "lead_novo",
    };
    const { data: cliente, error: cErr } = await supabase
      .from("clientes").insert(clienteFields as never).select().single();
    if (cErr || !cliente) { toast.error("Erro ao criar cliente"); console.error(cErr); return; }

    const casoFields = {
      cliente_id: (cliente as { id: string }).id,
      user_id: user.id,
      pipeline_stage: "lead_novo",
      categoria_segurada: (data.categoria_segurada as string) || null,
      tese: (data.tese as string) || null,
      responsavel: (data.responsavel as string) || null,
      observacoes: (data.observacoes as string) || null,
    };
    const { error: kErr } = await supabase.from("casos_salario_maternidade").insert(casoFields as never);
    if (kErr) { toast.error("Erro ao criar caso SM"); console.error(kErr); return; }

    toast.success("Cliente SM criada");
    refetch(); refetchClientes();
  }

  if (loading) return <div className="flex items-center justify-center flex-1 p-10"><div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" /></div>;

  const smClientes = casos.map(mapToSmCliente);
  const mappedHistorico: SmHistorico[] = historico.map(h => ({ id: h.id, cliente_id: h.cliente_id, user_id: h.user_id, tipo: h.tipo, descricao: h.descricao, dados: h.dados, created_at: h.created_at }));

  if (selected) {
    const currentCaso = casos.find(c => c.id === selected.id) ?? selected;
    const current = mapToSmCliente(currentCaso);
    return (
      <div className="flex-1 p-4 sm:p-6 lg:p-8">
        <SmClienteDetail
          cliente={current}
          historico={mappedHistorico}
          documentos={[]}
          onBack={() => setSelected(null)}
          onSave={data => update(currentCaso.id, data as any)}
          onAddHistorico={addHistorico}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <SmPipeline
        clientes={smClientes}
        onClienteClick={c => { const caso = casos.find(x => x.id === c.id); if (caso) setSelected(caso); }}
        onStageChange={(id, stage) => { const caso = casos.find(x => x.id === id); updateStage(id, stage, caso?.cliente_id ?? ""); }}
        onAdd={() => setShowForm(true)}
      />
      <SmClienteFormDialog open={showForm} onOpenChange={setShowForm} onSubmit={handleCreate} />
    </div>
  );
}
