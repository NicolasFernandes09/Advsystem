import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { SmPipeline } from "@/components/sm/sm-pipeline";
import { SmClienteFormDialog } from "@/components/sm/sm-cliente-form";
import { SmClienteDetail } from "@/components/sm/sm-cliente-detail";
import { useCasosSm, useCasoSmDetail } from "@/hooks/use-casos-sm";
import { useClientes } from "@/hooks/use-clientes";
import { useFaturamentos } from "@/hooks/use-faturamentos";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import type { CasoSalarioMaternidade, Faturamento } from "@/lib/types";
import type { SmCliente, SmHistorico, SmDocumento } from "@/lib/sm-types";

export const Route = createFileRoute("/_authenticated/sm-clientes")({
  component: SmClientesPage,
});

interface FaturamentoAgg {
  valor_honorarios: number;
  valor_faturamento: number;
  valor_pagamentos: number;
  status_financeiro: string;
}

const EMPTY_AGG: FaturamentoAgg = {
  valor_honorarios: 0,
  valor_faturamento: 0,
  valor_pagamentos: 0,
  status_financeiro: "pendente",
};

// casos_salario_maternidade não tem colunas financeiras — os valores vêm
// sempre de public.faturamentos (única fonte de verdade financeira).
function aggregateFaturamentos(rows: Faturamento[]): FaturamentoAgg {
  if (rows.length === 0) return EMPTY_AGG;
  const valor_honorarios = rows
    .filter((f) => f.tipo === "honorario")
    .reduce((s, f) => s + (Number(f.valor) || 0), 0);
  const valor_faturamento = rows.reduce((s, f) => s + (Number(f.valor) || 0), 0);
  const valor_pagamentos = rows
    .filter((f) => f.status === "pago")
    .reduce((s, f) => s + (Number(f.valor) || 0), 0);
  let status_financeiro = "pendente";
  if (rows.every((f) => f.status === "pago")) status_financeiro = "pago";
  else if (rows.some((f) => f.status === "atrasado")) status_financeiro = "atrasado";
  else if (rows.some((f) => f.status === "pago")) status_financeiro = "parcial";
  return { valor_honorarios, valor_faturamento, valor_pagamentos, status_financeiro };
}

// Map CasoSM to SmCliente for backward compat with existing SM components
function mapToSmCliente(c: CasoSalarioMaternidade, agg: FaturamentoAgg): SmCliente {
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
    ...agg,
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

// Campos do formulário SmCliente que na verdade pertencem à tabela `clientes`
// (dados pessoais/comerciais), não a `casos_salario_maternidade`.
const CLIENTE_FIELD_KEYS = [
  "nome",
  "cpf",
  "telefone",
  "whatsapp",
  "email",
  "endereco",
  "cidade",
  "estado",
  "origem",
  "campanha",
] as const;

// Campos que não existem em nenhuma tabela editável diretamente — são
// derivados de public.faturamentos e só podem mudar via lançamento de
// faturamento (ver aba "Financeiro" -> onAddFaturamento).
const PHANTOM_FINANCIAL_KEYS = [
  "valor_honorarios",
  "valor_faturamento",
  "valor_pagamentos",
  "status_financeiro",
] as const;

// Campos somente-leitura / gerenciados pelo sistema — nunca enviados em updates.
const READONLY_KEYS = ["id", "user_id", "created_at", "updated_at", "data_entrada"] as const;

export function splitSmClienteUpdate(data: Partial<SmCliente>) {
  const clienteFields: Record<string, unknown> = {};
  const casoFields: Record<string, unknown> = {};

  for (const [key, value] of Object.entries(data)) {
    if ((READONLY_KEYS as readonly string[]).includes(key)) continue;
    if ((PHANTOM_FINANCIAL_KEYS as readonly string[]).includes(key)) continue;
    if ((CLIENTE_FIELD_KEYS as readonly string[]).includes(key)) clienteFields[key] = value;
    else casoFields[key] = value;
  }

  return { clienteFields, casoFields };
}

function SmClientesPage() {
  const { user } = useAuth();
  const { casos, loading, updateStage, refetch } = useCasosSm();
  const { refetch: refetchClientes } = useClientes();
  const {
    faturamentos,
    create: createFaturamento,
    refetch: refetchFaturamentos,
  } = useFaturamentos();
  const [selected, setSelected] = useState<CasoSalarioMaternidade | null>(null);
  const [showForm, setShowForm] = useState(false);
  const { historico, addHistorico } = useCasoSmDetail(
    selected?.id ?? null,
    selected?.cliente_id ?? null,
  );

  const faturamentosByCaso = useMemo(() => {
    const map: Record<string, Faturamento[]> = {};
    for (const f of faturamentos) {
      if (!f.caso_sm_id) continue;
      (map[f.caso_sm_id] ??= []).push(f);
    }
    return map;
  }, [faturamentos]);

  async function handleCreate(data: Record<string, unknown>) {
    if (!user) {
      toast.error("Sessão expirada");
      return;
    }
    const clienteFields = {
      nome: data.nome,
      cpf: data.cpf || null,
      telefone: data.telefone || null,
      whatsapp: data.whatsapp || null,
      email: data.email || null,
      cidade: data.cidade || null,
      estado: data.estado || null,
      origem: data.origem || null,
      campanha: data.campanha || null,
      responsavel: data.responsavel || null,
      user_id: user.id,
      pipeline_stage: "lead_novo",
    };
    const { data: cliente, error: cErr } = await supabase
      .from("clientes")
      .insert(clienteFields as never)
      .select()
      .single();
    if (cErr || !cliente) {
      toast.error("Erro ao criar cliente");
      console.error(cErr);
      return;
    }

    const casoFields = {
      cliente_id: (cliente as { id: string }).id,
      user_id: user.id,
      pipeline_stage: "lead_novo",
      categoria_segurada: (data.categoria_segurada as string) || null,
      tese: (data.tese as string) || null,
      responsavel: (data.responsavel as string) || null,
      observacoes: (data.observacoes as string) || null,
    };
    const { error: kErr } = await supabase
      .from("casos_salario_maternidade")
      .insert(casoFields as never);
    if (kErr) {
      toast.error("Erro ao criar caso SM");
      console.error(kErr);
      return;
    }

    toast.success("Cliente SM criada");
    refetch();
    refetchClientes();
  }

  async function handleSave(casoId: string, clienteId: string, data: Partial<SmCliente>) {
    const { clienteFields, casoFields } = splitSmClienteUpdate(data);

    if (Object.keys(clienteFields).length > 0) {
      const { error } = await supabase
        .from("clientes")
        .update(clienteFields as never)
        .eq("id", clienteId);
      if (error) {
        toast.error("Erro ao atualizar dados do cliente");
        console.error(error);
        return;
      }
    }
    if (Object.keys(casoFields).length > 0) {
      const { error } = await supabase
        .from("casos_salario_maternidade")
        .update(casoFields as never)
        .eq("id", casoId);
      if (error) {
        toast.error("Erro ao atualizar caso SM");
        console.error(error);
        return;
      }
    }
    toast.success("Caso SM atualizado");
    refetch();
    refetchClientes();
  }

  async function handleAddFaturamento(
    casoId: string,
    clienteId: string,
    payload: { tipo: string; descricao: string; valor: number; status: string },
  ) {
    await createFaturamento({ ...payload, caso_sm_id: casoId, cliente_id: clienteId });
    refetchFaturamentos();
  }

  if (loading)
    return (
      <div className="flex items-center justify-center flex-1 p-10">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );

  const smClientes = casos.map((c) =>
    mapToSmCliente(c, aggregateFaturamentos(faturamentosByCaso[c.id] ?? [])),
  );
  const mappedHistorico: SmHistorico[] = historico.map((h) => ({
    id: h.id,
    cliente_id: h.cliente_id,
    user_id: h.user_id,
    tipo: h.tipo,
    descricao: h.descricao,
    dados: h.dados,
    created_at: h.created_at,
  }));

  if (selected) {
    const currentCaso = casos.find((c) => c.id === selected.id) ?? selected;
    const current = mapToSmCliente(
      currentCaso,
      aggregateFaturamentos(faturamentosByCaso[currentCaso.id] ?? []),
    );
    return (
      <div className="flex-1 p-4 sm:p-6 lg:p-8">
        <SmClienteDetail
          cliente={current}
          historico={mappedHistorico}
          documentos={[] as SmDocumento[]}
          faturamentos={faturamentosByCaso[currentCaso.id] ?? []}
          onBack={() => setSelected(null)}
          onSave={(data) => handleSave(currentCaso.id, currentCaso.cliente_id, data)}
          onAddHistorico={addHistorico}
          onAddFaturamento={(payload) =>
            handleAddFaturamento(currentCaso.id, currentCaso.cliente_id, payload)
          }
        />
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <SmPipeline
        clientes={smClientes}
        onClienteClick={(c) => {
          const caso = casos.find((x) => x.id === c.id);
          if (caso) setSelected(caso);
        }}
        onStageChange={(id, stage) => {
          const caso = casos.find((x) => x.id === id);
          updateStage(id, stage, caso?.cliente_id ?? "");
        }}
        onAdd={() => setShowForm(true)}
      />
      <SmClienteFormDialog open={showForm} onOpenChange={setShowForm} onSubmit={handleCreate} />
    </div>
  );
}
