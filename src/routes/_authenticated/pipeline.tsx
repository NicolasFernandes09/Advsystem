import { createFileRoute } from "@tanstack/react-router";
import { useState, useCallback } from "react";
import { PipelineKanban } from "@/components/crm/pipeline-kanban";
import { ClienteFormDialog } from "@/components/crm/lead-form-dialog";
import { ClienteDetail } from "@/components/crm/lead-detail";
import { useClientes, useClienteDetail } from "@/hooks/use-clientes";
import type { Cliente } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/pipeline")({
  component: PipelinePage,
});

function PipelinePage() {
  const { clientes, loading, createCliente, updateCliente, updateStage } = useClientes();
  const [selected, setSelected] = useState<Cliente | null>(null);
  const [showForm, setShowForm] = useState(false);
  const { historico, addHistorico } = useClienteDetail(selected?.id ?? null);

  if (loading) {
    return (
      <div className="flex items-center justify-center flex-1 p-10">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  if (selected) {
    const current = clientes.find((c) => c.id === selected.id) ?? selected;
    return (
      <div className="flex-1 p-4 sm:p-6 lg:p-8">
        <ClienteDetail
          cliente={current}
          historico={historico}
          onBack={() => setSelected(null)}
          onSave={(data) => updateCliente(current.id, data)}
          onAddHistorico={addHistorico}
        />
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <PipelineKanban
        clientes={clientes}
        onClienteClick={setSelected}
        onStageChange={updateStage}
        onAdd={() => setShowForm(true)}
      />
      <ClienteFormDialog open={showForm} onOpenChange={setShowForm} onSubmit={createCliente} />
    </div>
  );
}
