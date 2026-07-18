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
  type DragOverEvent,
} from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { useDroppable } from "@dnd-kit/core";
import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Search, Plus, Phone, MapPin, Calendar, User, ThermometerSun } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Cliente } from "@/lib/types";
import { PIPELINE_STAGES } from "@/lib/crm-types";

const STAGES = PIPELINE_STAGES.map((s) => ({
  ...s,
  color:
    s.id === "lead_novo"
      ? "bg-blue-500/10 text-blue-700 border-blue-200"
      : s.id === "em_atendimento"
        ? "bg-amber-500/10 text-amber-700 border-amber-200"
        : s.id === "qualificado"
          ? "bg-emerald-500/10 text-emerald-700 border-emerald-200"
          : s.id === "aguardando_documentos"
            ? "bg-orange-500/10 text-orange-700 border-orange-200"
            : s.id === "analise_juridica"
              ? "bg-purple-500/10 text-purple-700 border-purple-200"
              : s.id === "contrato_enviado"
                ? "bg-cyan-500/10 text-cyan-700 border-cyan-200"
                : s.id === "contrato_assinado"
                  ? "bg-green-500/10 text-green-700 border-green-200"
                  : s.id === "nao_fechou"
                    ? "bg-red-500/10 text-red-700 border-red-200"
                    : s.id === "followup"
                      ? "bg-yellow-500/10 text-yellow-700 border-yellow-200"
                      : "bg-gray-500/10 text-gray-600 border-gray-200",
}));

const TEMP_COLORS: Record<string, string> = {
  frio: "text-blue-500",
  morno: "text-amber-500",
  quente: "text-red-500",
};

function KanbanColumn({
  stage,
  clientes,
  onClienteClick,
}: {
  stage: (typeof STAGES)[number];
  clientes: Cliente[];
  onClienteClick: (c: Cliente) => void;
}) {
  const { setNodeRef, isOver } = useDroppable({ id: stage.id });
  return (
    <div className="flex-shrink-0 w-[280px]">
      <div
        className={cn(
          "rounded-xl border border-border bg-card/60 backdrop-blur-sm transition-all duration-200",
          isOver && "ring-2 ring-primary/30 border-primary/40",
        )}
      >
        <div className="p-3 border-b border-border/60">
          <div className="flex items-center justify-between">
            <span
              className={cn(
                "inline-flex items-center rounded-md border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider",
                stage.color,
              )}
            >
              {stage.label}
            </span>
            <span className="text-xs font-medium text-muted-foreground">{clientes.length}</span>
          </div>
        </div>
        <div
          ref={setNodeRef}
          className="p-2 min-h-[200px] max-h-[calc(100vh-280px)] overflow-y-auto space-y-2"
        >
          <SortableContext items={clientes.map((c) => c.id)} strategy={verticalListSortingStrategy}>
            {clientes.map((c) => (
              <SortableClienteCard key={c.id} cliente={c} onSelect={onClienteClick} />
            ))}
          </SortableContext>
        </div>
      </div>
    </div>
  );
}

// Memoizado: `onSelect` é a mesma referência estável do componente pai
// (setSelected) e `cliente` só troca de referência quando o dado de verdade
// muda (o array vem de react-query, e .filter() preserva a identidade dos
// itens retidos) — sem isso, toda tecla digitada na busca ou todo drag no
// board re-renderizava todos os cards de todas as colunas.
const SortableClienteCard = memo(function SortableClienteCard({
  cliente,
  onSelect,
}: {
  cliente: Cliente;
  onSelect: (c: Cliente) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: cliente.id,
  });
  const style = { transform: CSS.Transform.toString(transform), transition };
  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={() => onSelect(cliente)}
      className={cn(
        "rounded-lg border border-border/80 bg-card p-3 cursor-pointer transition-all duration-150 hover:shadow-md hover:border-primary/30",
        isDragging && "opacity-50 shadow-lg ring-2 ring-primary/20",
      )}
    >
      <ClienteCardContent cliente={cliente} />
    </div>
  );
});

const ClienteCardContent = memo(function ClienteCardContent({ cliente }: { cliente: Cliente }) {
  return (
    <div className="space-y-2">
      <div className="flex items-start justify-between gap-2">
        <h4 className="text-sm font-medium text-foreground leading-tight truncate">
          {cliente.nome}
        </h4>
        {cliente.temperatura && (
          <ThermometerSun
            className={cn("h-3.5 w-3.5 flex-shrink-0", TEMP_COLORS[cliente.temperatura] ?? "")}
          />
        )}
      </div>
      {(cliente.cidade || cliente.estado) && (
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <MapPin className="h-3 w-3" />
          <span className="truncate">
            {[cliente.cidade, cliente.estado].filter(Boolean).join("/")}
          </span>
        </div>
      )}
      {cliente.telefone && (
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <Phone className="h-3 w-3" />
          <span>{cliente.telefone}</span>
        </div>
      )}
      {cliente.responsavel && (
        <div className="flex items-center gap-1 text-[11px] text-muted-foreground">
          <User className="h-3 w-3" />
          <span className="truncate">{cliente.responsavel}</span>
        </div>
      )}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-[10px] text-muted-foreground">
          <Calendar className="h-3 w-3" />
          {new Date(cliente.data_entrada).toLocaleDateString("pt-BR")}
        </div>
        {cliente.origem && (
          <span className="text-[10px] text-muted-foreground bg-muted/60 px-1.5 py-0.5 rounded">
            {cliente.origem}
          </span>
        )}
      </div>
      {cliente.tags && cliente.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 pt-1">
          {cliente.tags.slice(0, 3).map((tag) => (
            <Badge
              key={tag}
              variant="outline"
              className="text-[9px] px-1.5 py-0 h-4 border-primary/20 text-primary/80"
            >
              {tag}
            </Badge>
          ))}
        </div>
      )}
    </div>
  );
});

interface PipelineKanbanProps {
  clientes: Cliente[];
  onClienteClick: (c: Cliente) => void;
  onStageChange: (id: string, newStage: string) => void;
  onAdd: () => void;
}

export function PipelineKanban({
  clientes,
  onClienteClick,
  onStageChange,
  onAdd,
}: PipelineKanbanProps) {
  const [search, setSearch] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 8 } }));

  const filtered = useMemo(() => {
    if (!search) return clientes;
    const q = search.toLowerCase();
    return clientes.filter(
      (c) =>
        c.nome.toLowerCase().includes(q) ||
        c.telefone?.toLowerCase().includes(q) ||
        c.cidade?.toLowerCase().includes(q) ||
        c.responsavel?.toLowerCase().includes(q) ||
        c.origem?.toLowerCase().includes(q),
    );
  }, [clientes, search]);

  const byStage = useMemo(() => {
    const map: Record<string, Cliente[]> = {};
    for (const s of STAGES) map[s.id] = [];
    for (const c of filtered) {
      if (map[c.pipeline_stage]) map[c.pipeline_stage].push(c);
    }
    return map;
  }, [filtered]);

  const active = activeId ? clientes.find((c) => c.id === activeId) : null;

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    setActiveId(null);
    if (!over) return;
    const id = active.id as string;
    const overId = over.id as string;
    const targetStage = STAGES.find((s) => s.id === overId);
    if (targetStage) {
      const c = clientes.find((x) => x.id === id);
      if (c && c.pipeline_stage !== targetStage.id) onStageChange(id, targetStage.id);
      return;
    }
    const target = clientes.find((x) => x.id === overId);
    if (target) {
      const c = clientes.find((x) => x.id === id);
      if (c && c.pipeline_stage !== target.pipeline_stage) onStageChange(id, target.pipeline_stage);
    }
  }

  return (
    <div className="flex flex-col h-full">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground">
            Pipeline Comercial
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestão visual de clientes e oportunidades
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <div className="relative flex-1 sm:w-64">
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
            <span className="hidden sm:inline">Novo Cliente</span>
          </Button>
        </div>
      </div>
      <div className="flex-1 overflow-x-auto pb-4">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCorners}
          onDragStart={(e: DragStartEvent) => setActiveId(e.active.id as string)}
          onDragEnd={handleDragEnd}
        >
          <div className="flex gap-3 min-w-max">
            {STAGES.map((stage) => (
              <KanbanColumn
                key={stage.id}
                stage={stage}
                clientes={byStage[stage.id] || []}
                onClienteClick={onClienteClick}
              />
            ))}
          </div>
          <DragOverlay>
            {active ? (
              <div className="w-[280px] rounded-lg border border-primary/30 bg-card p-3 shadow-xl">
                <ClienteCardContent cliente={active} />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
}
