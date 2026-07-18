import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useClientes, useClienteDetail } from "@/hooks/use-clientes";
import { ClienteDetail } from "@/components/crm/lead-detail";
import { ClienteFormDialog } from "@/components/crm/lead-form-dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Search, Plus, Phone, MapPin, Calendar, ThermometerSun, User } from "lucide-react";
import { cn } from "@/lib/utils";
import { PIPELINE_STAGES } from "@/lib/crm-types";
import type { Cliente } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/leads")({
  component: LeadsPage,
});

const TEMP_COLORS: Record<string, string> = {
  frio: "text-blue-500",
  morno: "text-amber-500",
  quente: "text-red-500",
};

function LeadsPage() {
  const { clientes, loading, createCliente, updateCliente } = useClientes();
  const [selected, setSelected] = useState<Cliente | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const { historico, addHistorico } = useClienteDetail(selected?.id ?? null);

  const filtered = search
    ? clientes.filter(
        (c) =>
          c.nome.toLowerCase().includes(search.toLowerCase()) ||
          c.telefone?.toLowerCase().includes(search.toLowerCase()) ||
          c.cidade?.toLowerCase().includes(search.toLowerCase()),
      )
    : clientes;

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
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground">
            Clientes
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {clientes.length} clientes cadastrados
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
          <Button size="sm" onClick={() => setShowForm(true)} className="gap-1.5">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Novo Cliente</span>
          </Button>
        </div>
      </div>

      <div className="space-y-2">
        {filtered.map((cliente) => {
          const stageLabel =
            PIPELINE_STAGES.find((s) => s.id === cliente.pipeline_stage)?.label ??
            cliente.pipeline_stage;
          return (
            <div
              key={cliente.id}
              onClick={() => setSelected(cliente)}
              className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-3.5 rounded-xl border border-border/60 bg-card cursor-pointer hover:shadow-md hover:border-primary/30 transition-all duration-150"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-medium truncate">{cliente.nome}</h3>
                  {cliente.temperatura && (
                    <ThermometerSun
                      className={cn("h-3.5 w-3.5", TEMP_COLORS[cliente.temperatura] ?? "")}
                    />
                  )}
                </div>
                <div className="flex flex-wrap items-center gap-3 mt-1 text-[11px] text-muted-foreground">
                  {cliente.telefone && (
                    <span className="flex items-center gap-1">
                      <Phone className="h-3 w-3" />
                      {cliente.telefone}
                    </span>
                  )}
                  {(cliente.cidade || cliente.estado) && (
                    <span className="flex items-center gap-1">
                      <MapPin className="h-3 w-3" />
                      {[cliente.cidade, cliente.estado].filter(Boolean).join("/")}
                    </span>
                  )}
                  {cliente.responsavel && (
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {cliente.responsavel}
                    </span>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Badge variant="outline" className="text-[10px]">
                  {stageLabel}
                </Badge>
                <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {new Date(cliente.data_entrada).toLocaleDateString("pt-BR")}
                </span>
              </div>
            </div>
          );
        })}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-muted-foreground">
            <p className="text-sm">Nenhum cliente encontrado</p>
          </div>
        )}
      </div>

      <ClienteFormDialog open={showForm} onOpenChange={setShowForm} onSubmit={createCliente} />
    </div>
  );
}
