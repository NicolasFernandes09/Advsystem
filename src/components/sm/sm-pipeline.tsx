import { useState, useMemo, memo } from "react";
import {
  DndContext,
  DragOverlay,
  closestCorners,
  PointerSensor,
  useSensor,
  useSensors,
  type DragStartEvent,
  type DragEndEvent,
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Search, Plus, Phone, MapPin, Calendar, User, AlertTriangle, Baby } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { SmCliente } from "@/lib/sm-types";
import { SM_PIPELINE_GROUPS, SM_ALL_STAGES } from "@/lib/sm-types";

function SmKanbanColumn({
  stage,
  clientes,
  onClienteClick,
}: {
  stage: { id: string; label: string; color: string };
  clientes: SmCliente[];
  onClienteClick: (c: SmCliente) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id });
  return (
    <div className="flex-shrink-0 w-[260px]">
      <div
        className={cn(
          "rounded-xl border border-border bg-card/60 backdrop-blur-sm transition-all duration-200",
          isOver && "ring-2 ring-primary/30 border-primary/40",
        )}
      >
        <div className="p-2.5 border-b border-border/60">
          <div className="flex items-center justify-between">
            <span
              className={cn(
                "inline-flex items-center rounded-md border px-2 py-0.5 text-[9px] font-semibold uppercase tracking-wider",
                stage.color,
              )}
            >
              {stage.label}
            </span>
            <span className="text-[10px] font-medium text-muted-foreground">{clientes.length}</span>
          </div>
        </div>
        <div
          ref={setNodeRef}
          className="p-1.5 min-h-[120px] max-h-[calc(100vh-300px)] overflow-y-auto space-y-1.5"
        >
          <SortableContext items={clientes.map((c) => c.id)} strategy={verticalListSortingStrategy}>
            {clientes.map((c) => (
              <SortableSmCard key={c.id} cliente={c} onSelect={onClienteClick} />
            ))}
          </SortableContext>
        </div>
      </div>
    </div>
  );
}

// Memoizado pelo mesmo motivo de pipeline-kanban.tsx: `onSelect` é estável
// (setSelected do componente pai) e `cliente` só troca de referência quando
// o dado muda de verdade.
const SortableSmCard = memo(function SortableSmCard({
  cliente,
  onSelect,
}: {
  cliente: SmCliente;
  onSelect: (c: SmCliente) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: cliente.id,
  });
  const style = { transform: CSS.Transform.toString(transform), transition };

  const hasAlert =
    cliente.prazo_exigencia &&
    new Date(cliente.prazo_exigencia) <= new Date(Date.now() + 3 * 86400000);

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onSelect(cliente)}
      className={cn(
        "rounded-lg border border-border/80 bg-card p-2.5 cursor-pointer transition-all duration-150",
        "hover:shadow-md hover:border-primary/30",
        isDragging && "opacity-50 shadow-lg",
        hasAlert && "border-red-300 bg-red-50/30",
      )}
    >
      <SmCardContent cliente={cliente} hasAlert={!!hasAlert} />
    </div>
  );
});

const SmCardContent = memo(function SmCardContent({
  cliente,
  hasAlert,
}: {
  cliente: SmCliente;
  hasAlert: boolean;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-start justify-between gap-1">
        <h4 className="text-xs font-medium text-foreground leading-tight truncate">
          {cliente.nome}
        </h4>
        {hasAlert && <AlertTriangle className="h-3 w-3 text-red-500 flex-shrink-0" />}
      </div>
      {cliente.tese && (
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <Baby className="h-3 w-3" />
          <span className="truncate">{cliente.tese}</span>
        </div>
      )}
      {(cliente.cidade || cliente.estado) && (
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <MapPin className="h-2.5 w-2.5" />
          <span className="truncate">
            {[cliente.cidade, cliente.estado].filter(Boolean).join("/")}
          </span>
        </div>
      )}
      <div className="flex items-center justify-between">
        <span className="text-[9px] text-muted-foreground flex items-center gap-1">
          <Calendar className="h-2.5 w-2.5" />
          {new Date(cliente.data_entrada).toLocaleDateString("pt-BR")}
        </span>
        {cliente.responsavel && (
          <span className="text-[9px] text-muted-foreground truncate max-w-[80px]">
            {cliente.responsavel}
          </span>
        )}
      </div>
    </div>
  );
});

interface SmPipelineProps {
  clientes: SmCliente[];
  onClienteClick: (c: SmCliente) => void;
  onStageChange: (id: string, stage: string) => void;
  onAdd: () => void;
}

export function SmPipeline({ clientes, onClienteClick, onStageChange, onAdd }: SmPipelineProps) {
  const [search, setSearch] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [activeGroup, setActiveGroup] = useState<number>(0);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const filtered = useMemo(() => {
    if (!search) return clientes;
    const q = search.toLowerCase();
    return clientes.filter(
      (c) =>
        c.nome.toLowerCase().includes(q) ||
        c.telefone?.includes(q) ||
        c.tese?.toLowerCase().includes(q) ||
        c.responsavel?.toLowerCase().includes(q),
    );
  }, [clientes, search]);

  const byStage = useMemo(() => {
    const map: Record<string, SmCliente[]> = {};
    SM_ALL_STAGES.forEach((s) => (map[s.id] = []));
    filtered.forEach((c) => {
      if (map[c.pipeline_stage]) map[c.pipeline_stage].push(c);
    });
    return map;
  }, [filtered]);

  const activeCliente = activeId ? clientes.find((c) => c.id === activeId) : null;

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    if (!over) return;
    const clienteId = active.id as string;
    const overId = over.id as string;
    const targetStage = SM_ALL_STAGES.find((s) => s.id === overId);
    if (targetStage) {
      const c = clientes.find((x) => x.id === clienteId);
      if (c && c.pipeline_stage !== targetStage.id) onStageChange(clienteId, targetStage.id);
      return;
    }
    const targetCliente = clientes.find((x) => x.id === overId);
    if (targetCliente) {
      const c = clientes.find((x) => x.id === clienteId);
      if (c && c.pipeline_stage !== targetCliente.pipeline_stage)
        onStageChange(clienteId, targetCliente.pipeline_stage);
    }
  }

  const currentGroup = SM_PIPELINE_GROUPS[activeGroup];

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-4">
        <div>
          <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground">
            Pipeline Salário-Maternidade
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestão operacional de casos previdenciários
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-56">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Buscar cliente..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 h-9"
            />
          </div>
          <Button size="sm" onClick={onAdd} className="gap-1.5">
            <Plus className="h-4 w-4" />
            <span className="hidden sm:inline">Nova Cliente</span>
          </Button>
        </div>
      </div>

      {/* Group tabs */}
      <div className="flex flex-wrap gap-1.5 mb-4">
        {SM_PIPELINE_GROUPS.map((g, i) => (
          <button
            key={g.label}
            onClick={() => setActiveGroup(i)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200",
              i === activeGroup
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/40 text-muted-foreground hover:bg-muted",
            )}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* Kanban */}
      <div className="flex-1 overflow-x-auto pb-4">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={(e: DragStartEvent) => setActiveId(e.active.id as string)}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-2.5 min-w-max">
            {currentGroup.stages.map((stage) => (
              <SmKanbanColumn
                key={stage.id}
                stage={stage}
                clientes={byStage[stage.id] || []}
                onClienteClick={onClienteClick}
              />
            ))}
          </div>
          <DragOverlay>
            {activeCliente ? (
              <div className="w-[260px] rounded-lg border border-primary/30 bg-card p-2.5 shadow-xl">
                <SmCardContent cliente={activeCliente} hasAlert={false} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}
