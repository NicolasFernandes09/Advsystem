/**
 * @deprecated Use useClientes from @/hooks/use-clientes instead.
 * This hook is kept for backward compatibility and now reads from the "clientes" table.
 */
import { useClientes, useClienteDetail } from "@/hooks/use-clientes";
import type { Cliente } from "@/lib/types";
import type { Lead, LeadHistory, LeadDocument } from "@/lib/crm-types";

// Re-export using the new table, mapping the interface
export function useLeads() {
  const { clientes, loading, createCliente, updateCliente, updateStage, refetch } = useClientes();

  // Map Cliente → Lead-compatible shape
  const leads: Lead[] = clientes.map((c) => ({
    ...c,
    data_entrada: c.data_entrada,
    created_at: c.created_at,
    updated_at: c.updated_at,
    temperatura: (c.temperatura as Lead["temperatura"]) ?? null,
    pipeline_stage: c.pipeline_stage ?? "lead_novo",
    pipeline_order: c.pipeline_order ?? 0,
    prioridade: c.prioridade ?? "media",
    score: c.score ?? 0,
    chance_fechamento: c.chance_fechamento ?? 0,
    tags: c.tags ?? [],
    // Fields that existed on leads but not on clientes — default nulls
    categoria_segurada: null,
    dpp: null,
    data_parto: null,
    contribuicao_direito: null,
    tese: null,
    viabilidade: null,
    risco: null,
    observacoes_juridicas: null,
    necessidade_complementacao: null,
    gps: null,
    pendencias_juridicas: null,
  }));

  return {
    leads,
    loading,
    createLead: createCliente,
    updateLead: (id: string, data: Partial<Lead>) => updateCliente(id, data as Partial<Cliente>),
    updateStage,
    refetch,
  };
}

export function useLeadDetail(leadId: string | null) {
  const { historico, addHistorico, refetch } = useClienteDetail(leadId);

  const history: LeadHistory[] = historico.map((h) => ({
    id: h.id,
    lead_id: h.cliente_id,
    user_id: h.user_id,
    tipo: h.tipo,
    descricao: h.descricao,
    dados: h.dados,
    created_at: h.created_at,
  }));

  return {
    history,
    documents: [] as LeadDocument[],
    addHistory: addHistorico,
    refetch,
  };
}
