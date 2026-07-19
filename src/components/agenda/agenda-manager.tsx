import { useMemo, useState } from "react";
import {
  DndContext,
  DragOverlay,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  useDroppable,
  useDraggable,
  type DragEndEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import {
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  startOfDay,
  endOfDay,
  eachDayOfInterval,
  format,
  isSameMonth,
  isToday,
  addMonths,
  subMonths,
  addWeeks,
  subWeeks,
  addDays,
  subDays,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import {
  ChevronLeft,
  ChevronRight,
  Plus,
  List,
  CalendarDays,
  Clock,
  User,
  BellRing,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useAgendaEventos } from "@/hooks/use-agenda";
import { useClientes } from "@/hooks/use-clientes";
import { useColaboradores } from "@/hooks/use-colaboradores";
import type { AgendaEvento, AgendaRecorrenciaFrequencia, AgendaTipo } from "@/lib/types";

const TIPO_LABEL: Record<AgendaTipo, string> = {
  atendimento: "Atendimento",
  protocolo: "Protocolo",
  audiencia: "Audiência",
  prazo: "Prazo",
  retorno: "Retorno",
  cobranca: "Cobrança",
};
const TIPO_COLOR: Record<AgendaTipo, string> = {
  atendimento: "bg-blue-500/15 text-blue-700 border-blue-300/50",
  protocolo: "bg-purple-500/15 text-purple-700 border-purple-300/50",
  audiencia: "bg-red-500/15 text-red-700 border-red-300/50",
  prazo: "bg-amber-500/15 text-amber-700 border-amber-300/50",
  retorno: "bg-emerald-500/15 text-emerald-700 border-emerald-300/50",
  cobranca: "bg-orange-500/15 text-orange-700 border-orange-300/50",
};

// Lembrete é só um destaque visual dentro do app — não existe canal de
// envio real (push/e-mail/SMS) ativo no projeto.
function isLembreteAtivo(evento: AgendaEvento): boolean {
  if (!evento.lembrete_minutos_antes || evento.status !== "agendado") return false;
  const inicio = new Date(evento.data_inicio).getTime();
  const agora = Date.now();
  const janelaMs = evento.lembrete_minutos_antes * 60000;
  return inicio > agora && inicio - agora <= janelaMs;
}

function EventChip({ evento, onClick }: { evento: AgendaEvento; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: evento.id,
  });
  const style = transform
    ? { transform: `translate(${transform.x}px, ${transform.y}px)` }
    : undefined;
  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      className={cn(
        "text-[10px] px-1.5 py-0.5 rounded border truncate cursor-grab active:cursor-grabbing flex items-center gap-1",
        TIPO_COLOR[evento.tipo],
        evento.status === "cancelado" && "opacity-40 line-through",
        evento.status === "concluido" && "opacity-70",
        isDragging && "opacity-30",
      )}
      title={evento.titulo}
    >
      {isLembreteAtivo(evento) && <BellRing className="h-2.5 w-2.5 flex-shrink-0" />}
      {format(new Date(evento.data_inicio), "HH:mm")} {evento.titulo}
    </div>
  );
}

function DayCell({
  day,
  currentMonth,
  eventos,
  onAdd,
  onEventClick,
}: {
  day: Date;
  currentMonth: Date;
  eventos: AgendaEvento[];
  onAdd: (day: Date) => void;
  onEventClick: (e: AgendaEvento) => void;
}) {
  const dayKey = format(day, "yyyy-MM-dd");
  const { setNodeRef, isOver } = useDroppable({ id: dayKey });
  const inMonth = isSameMonth(day, currentMonth);
  const visible = eventos.slice(0, 3);
  const overflow = eventos.length - visible.length;

  return (
    <div
      ref={setNodeRef}
      className={cn(
        "min-h-[104px] border border-border/40 p-1.5 flex flex-col gap-1 group transition-colors",
        !inMonth && "bg-muted/20",
        isOver && "ring-2 ring-primary/40 bg-primary/5",
      )}
    >
      <div className="flex items-center justify-between">
        <span
          className={cn(
            "text-[11px] font-medium",
            !inMonth && "text-muted-foreground/50",
            isToday(day) &&
              "flex items-center justify-center w-5 h-5 rounded-full bg-primary text-primary-foreground",
          )}
        >
          {format(day, "d")}
        </span>
        <button
          onClick={() => onAdd(day)}
          className="opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-primary"
        >
          <Plus className="h-3 w-3" />
        </button>
      </div>
      <div className="flex flex-col gap-0.5 overflow-hidden">
        {visible.map((ev) => (
          <EventChip key={ev.id} evento={ev} onClick={() => onEventClick(ev)} />
        ))}
        {overflow > 0 && (
          <span className="text-[9px] text-muted-foreground pl-1">+{overflow} mais</span>
        )}
      </div>
    </div>
  );
}

const WEEKDAYS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

type AgendaView = "mes" | "semana" | "dia" | "lista";

export function AgendaManager() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [view, setView] = useState<AgendaView>("mes");
  const [showForm, setShowForm] = useState(false);
  const [selectedEvent, setSelectedEvent] = useState<AgendaEvento | null>(null);
  const [prefillDate, setPrefillDate] = useState<Date | null>(null);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [filtroTipo, setFiltroTipo] = useState<AgendaTipo | "todos">("todos");
  const [filtroResponsavel, setFiltroResponsavel] = useState<string>("todos");

  // "mes" e "lista" compartilham a mesma grade de mês (a lista é só outra
  // forma de olhar para o mesmo range); "semana" e "dia" buscam ranges
  // menores, evitando trazer o mês inteiro quando só um dia é exibido.
  const monthGridStart = startOfWeek(startOfMonth(currentDate), { locale: ptBR });
  const monthGridEnd = endOfWeek(endOfMonth(currentDate), { locale: ptBR });
  const weekStart = startOfWeek(currentDate, { locale: ptBR });
  const weekEnd = endOfWeek(currentDate, { locale: ptBR });
  const dayStart = startOfDay(currentDate);
  const dayEnd = endOfDay(currentDate);

  const { rangeStart, rangeEnd } =
    view === "semana"
      ? { rangeStart: weekStart, rangeEnd: weekEnd }
      : view === "dia"
        ? { rangeStart: dayStart, rangeEnd: dayEnd }
        : { rangeStart: monthGridStart, rangeEnd: monthGridEnd };

  const days = useMemo(
    () => eachDayOfInterval({ start: monthGridStart, end: monthGridEnd }),
    [monthGridStart, monthGridEnd],
  );
  const weekDays = useMemo(
    () => eachDayOfInterval({ start: weekStart, end: weekEnd }),
    [weekStart, weekEnd],
  );

  const {
    eventos: eventosBrutos,
    loading,
    create,
    reschedule,
    updateStatus,
    remove,
  } = useAgendaEventos({ from: rangeStart, to: rangeEnd });
  const { clientes } = useClientes();
  const { colaboradores } = useColaboradores();

  const eventos = useMemo(
    () =>
      eventosBrutos.filter(
        (ev) =>
          (filtroTipo === "todos" || ev.tipo === filtroTipo) &&
          (filtroResponsavel === "todos" || ev.responsavel_id === filtroResponsavel),
      ),
    [eventosBrutos, filtroTipo, filtroResponsavel],
  );

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  const eventosByDay = useMemo(() => {
    const map: Record<string, AgendaEvento[]> = {};
    for (const ev of eventos) {
      const key = format(new Date(ev.data_inicio), "yyyy-MM-dd");
      (map[key] ??= []).push(ev);
    }
    return map;
  }, [eventos]);

  const activeEvento = activeId ? eventos.find((e) => e.id === activeId) : null;

  function navegar(direcao: 1 | -1) {
    setCurrentDate((d) => {
      if (view === "semana") return direcao === 1 ? addWeeks(d, 1) : subWeeks(d, 1);
      if (view === "dia") return direcao === 1 ? addDays(d, 1) : subDays(d, 1);
      return direcao === 1 ? addMonths(d, 1) : subMonths(d, 1);
    });
  }

  function handleDragEnd(event: DragEndEvent) {
    setActiveId(null);
    const { active, over } = event;
    if (!over) return;
    const ev = eventos.find((e) => e.id === active.id);
    if (!ev) return;
    const newDay = over.id as string;
    const oldDate = new Date(ev.data_inicio);
    const [y, m, d] = newDay.split("-").map(Number);
    const novaData = new Date(oldDate);
    novaData.setFullYear(y, m - 1, d);
    if (format(novaData, "yyyy-MM-dd") === format(oldDate, "yyyy-MM-dd")) return;

    let novaDataFim: string | undefined;
    if (ev.data_fim) {
      const fim = new Date(ev.data_fim);
      fim.setFullYear(y, m - 1, d);
      novaDataFim = fim.toISOString();
    }
    reschedule({ id: ev.id, data_inicio: novaData.toISOString(), data_fim: novaDataFim });
  }

  const [form, setForm] = useState({
    titulo: "",
    descricao: "",
    tipo: "atendimento" as AgendaTipo,
    cliente_id: "",
    responsavel_id: "",
    data_inicio: "",
    lembrete_minutos_antes: "",
    repetirFrequencia: "nenhuma" as AgendaRecorrenciaFrequencia | "nenhuma",
    repetirVezes: "4",
  });

  function openCreate(day: Date) {
    setPrefillDate(day);
    setForm({
      titulo: "",
      descricao: "",
      tipo: "atendimento",
      cliente_id: "",
      responsavel_id: "",
      data_inicio: `${format(day, "yyyy-MM-dd")}T09:00`,
      lembrete_minutos_antes: "",
      repetirFrequencia: "nenhuma",
      repetirVezes: "4",
    });
    setShowForm(true);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.titulo.trim() || !form.data_inicio) return;
    create({
      titulo: form.titulo,
      descricao: form.descricao || null,
      tipo: form.tipo,
      cliente_id: form.cliente_id || null,
      responsavel_id: form.responsavel_id || null,
      data_inicio: new Date(form.data_inicio).toISOString(),
      lembrete_minutos_antes: form.lembrete_minutos_antes
        ? Number(form.lembrete_minutos_antes)
        : null,
      repetir:
        form.repetirFrequencia === "nenhuma"
          ? null
          : { frequencia: form.repetirFrequencia, vezes: Number(form.repetirVezes) || 1 },
    });
    setShowForm(false);
  }

  const listaOrdenada = useMemo(
    () =>
      [...eventos].sort(
        (a, b) => new Date(a.data_inicio).getTime() - new Date(b.data_inicio).getTime(),
      ),
    [eventos],
  );

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-primary" />
            Agenda
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Compromissos, prazos e audiências do escritório
          </p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 rounded-lg border border-border/60 p-0.5">
            <Button
              variant={view === "mes" ? "default" : "ghost"}
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => setView("mes")}
            >
              Mês
            </Button>
            <Button
              variant={view === "semana" ? "default" : "ghost"}
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => setView("semana")}
            >
              Semana
            </Button>
            <Button
              variant={view === "dia" ? "default" : "ghost"}
              size="sm"
              className="h-7 px-2.5 text-xs"
              onClick={() => setView("dia")}
            >
              Dia
            </Button>
            <Button
              variant={view === "lista" ? "default" : "ghost"}
              size="sm"
              className="h-7 px-2.5 text-xs gap-1"
              onClick={() => setView("lista")}
            >
              <List className="h-3 w-3" />
              Lista
            </Button>
          </div>
          <Button size="sm" onClick={() => openCreate(currentDate)} className="gap-1.5">
            <Plus className="h-4 w-4" />
            Novo Evento
          </Button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 mb-3">
        <Select value={filtroTipo} onValueChange={(v) => setFiltroTipo(v as AgendaTipo | "todos")}>
          <SelectTrigger className="h-8 w-auto text-xs gap-1.5">
            <SelectValue placeholder="Tipo" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os tipos</SelectItem>
            {(Object.keys(TIPO_LABEL) as AgendaTipo[]).map((t) => (
              <SelectItem key={t} value={t}>
                {TIPO_LABEL[t]}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={filtroResponsavel} onValueChange={setFiltroResponsavel}>
          <SelectTrigger className="h-8 w-auto text-xs gap-1.5">
            <SelectValue placeholder="Responsável" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="todos">Todos os responsáveis</SelectItem>
            {colaboradores.map((c) => (
              <SelectItem key={c.id} value={c.id}>
                {c.nome}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center justify-between mb-3">
        <Button variant="ghost" size="icon" onClick={() => navegar(-1)}>
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="text-sm font-medium capitalize">
          {view === "mes" && format(currentDate, "MMMM yyyy", { locale: ptBR })}
          {view === "semana" && `${format(weekStart, "dd/MM")} – ${format(weekEnd, "dd/MM/yyyy")}`}
          {view === "dia" && format(currentDate, "EEEE, dd 'de' MMMM", { locale: ptBR })}
          {view === "lista" && format(currentDate, "MMMM yyyy", { locale: ptBR })}
        </span>
        <Button variant="ghost" size="icon" onClick={() => navegar(1)}>
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {loading ? (
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
      ) : view === "mes" ? (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={(e: DragStartEvent) => setActiveId(e.active.id as string)}
          onDragEnd={handleDragEnd}
        >
          <div className="rounded-xl border border-border/60 overflow-hidden">
            <div className="grid grid-cols-7 bg-muted/30">
              {WEEKDAYS.map((d) => (
                <div
                  key={d}
                  className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground text-center py-2"
                >
                  {d}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-7">
              {days.map((day) => (
                <DayCell
                  key={day.toISOString()}
                  day={day}
                  currentMonth={currentDate}
                  eventos={eventosByDay[format(day, "yyyy-MM-dd")] ?? []}
                  onAdd={openCreate}
                  onEventClick={setSelectedEvent}
                />
              ))}
            </div>
          </div>
          <DragOverlay>
            {activeEvento ? (
              <div
                className={cn(
                  "text-[10px] px-2 py-1 rounded border shadow-lg",
                  TIPO_COLOR[activeEvento.tipo],
                )}
              >
                {activeEvento.titulo}
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      ) : view === "semana" ? (
        <div className="grid grid-cols-1 sm:grid-cols-7 gap-2">
          {weekDays.map((day) => {
            const dayKey = format(day, "yyyy-MM-dd");
            const dayEventos = (eventosByDay[dayKey] ?? []).sort(
              (a, b) => new Date(a.data_inicio).getTime() - new Date(b.data_inicio).getTime(),
            );
            return (
              <div
                key={dayKey}
                className={cn(
                  "rounded-xl border border-border/60 p-2 min-h-[140px]",
                  isToday(day) && "border-primary/50 bg-primary/[0.03]",
                )}
              >
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] font-medium capitalize text-muted-foreground">
                    {format(day, "EEE dd", { locale: ptBR })}
                  </span>
                  <button
                    onClick={() => openCreate(day)}
                    className="text-muted-foreground hover:text-primary"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
                <div className="flex flex-col gap-1">
                  {dayEventos.length === 0 && (
                    <p className="text-[10px] text-muted-foreground/60 text-center py-3">—</p>
                  )}
                  {dayEventos.map((ev) => (
                    <EventChip key={ev.id} evento={ev} onClick={() => setSelectedEvent(ev)} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      ) : view === "dia" ? (
        <div className="space-y-2">
          {listaOrdenada.length === 0 && (
            <Card>
              <CardContent className="py-16 text-center text-sm text-muted-foreground">
                Nenhum evento neste dia
              </CardContent>
            </Card>
          )}
          {listaOrdenada.map((ev) => {
            const cliente = clientes.find((c) => c.id === ev.cliente_id);
            const responsavel = colaboradores.find((c) => c.id === ev.responsavel_id);
            return (
              <div
                key={ev.id}
                onClick={() => setSelectedEvent(ev)}
                className="flex items-center gap-3 p-3.5 rounded-xl border border-border/60 bg-card cursor-pointer hover:border-primary/30 hover:shadow-md transition-all"
              >
                <div className="text-center flex-shrink-0 w-16">
                  <p className="text-lg font-semibold leading-none">
                    {format(new Date(ev.data_inicio), "HH:mm")}
                  </p>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <p
                      className={cn(
                        "text-sm font-medium truncate",
                        ev.status === "cancelado" && "line-through text-muted-foreground",
                      )}
                    >
                      {ev.titulo}
                    </p>
                    {isLembreteAtivo(ev) && (
                      <BellRing className="h-3 w-3 text-amber-500 flex-shrink-0" />
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[11px] text-muted-foreground">
                    {cliente && <span>{cliente.nome}</span>}
                    {responsavel && (
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {responsavel.nome}
                      </span>
                    )}
                    {ev.descricao && <span className="truncate">{ev.descricao}</span>}
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className={cn("text-[10px] flex-shrink-0", TIPO_COLOR[ev.tipo])}
                >
                  {TIPO_LABEL[ev.tipo]}
                </Badge>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="space-y-2">
          {listaOrdenada.length === 0 && (
            <Card>
              <CardContent className="py-16 text-center text-sm text-muted-foreground">
                Nenhum evento neste mês
              </CardContent>
            </Card>
          )}
          {listaOrdenada.map((ev) => {
            const cliente = clientes.find((c) => c.id === ev.cliente_id);
            const responsavel = colaboradores.find((c) => c.id === ev.responsavel_id);
            return (
              <div
                key={ev.id}
                onClick={() => setSelectedEvent(ev)}
                className="flex items-center gap-3 p-3.5 rounded-xl border border-border/60 bg-card cursor-pointer hover:border-primary/30 hover:shadow-md transition-all"
              >
                <div className="text-center flex-shrink-0 w-14">
                  <p className="text-[10px] text-muted-foreground uppercase">
                    {format(new Date(ev.data_inicio), "MMM", { locale: ptBR })}
                  </p>
                  <p className="text-lg font-semibold leading-none">
                    {format(new Date(ev.data_inicio), "dd")}
                  </p>
                </div>
                <div className="flex-1 min-w-0">
                  <p
                    className={cn(
                      "text-sm font-medium truncate",
                      ev.status === "cancelado" && "line-through text-muted-foreground",
                    )}
                  >
                    {ev.titulo}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 mt-0.5 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {format(new Date(ev.data_inicio), "HH:mm")}
                    </span>
                    {cliente && <span>{cliente.nome}</span>}
                    {responsavel && (
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {responsavel.nome}
                      </span>
                    )}
                  </div>
                </div>
                <Badge
                  variant="outline"
                  className={cn("text-[10px] flex-shrink-0", TIPO_COLOR[ev.tipo])}
                >
                  {TIPO_LABEL[ev.tipo]}
                </Badge>
              </div>
            );
          })}
        </div>
      )}

      {/* Criar evento */}
      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              Novo Evento{prefillDate ? ` — ${format(prefillDate, "dd/MM/yyyy")}` : ""}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="ev-titulo">Título *</Label>
              <Input
                id="ev-titulo"
                value={form.titulo}
                onChange={(e) => setForm((p) => ({ ...p, titulo: e.target.value }))}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Tipo</Label>
                <Select
                  value={form.tipo}
                  onValueChange={(v) => setForm((p) => ({ ...p, tipo: v as AgendaTipo }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {(Object.keys(TIPO_LABEL) as AgendaTipo[]).map((t) => (
                      <SelectItem key={t} value={t}>
                        {TIPO_LABEL[t]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="ev-data">Data e hora *</Label>
                <Input
                  id="ev-data"
                  type="datetime-local"
                  value={form.data_inicio}
                  onChange={(e) => setForm((p) => ({ ...p, data_inicio: e.target.value }))}
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Cliente</Label>
                <Select
                  value={form.cliente_id}
                  onValueChange={(v) => setForm((p) => ({ ...p, cliente_id: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Nenhum" />
                  </SelectTrigger>
                  <SelectContent>
                    {clientes.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Responsável</Label>
                <Select
                  value={form.responsavel_id}
                  onValueChange={(v) => setForm((p) => ({ ...p, responsavel_id: v }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Nenhum" />
                  </SelectTrigger>
                  <SelectContent>
                    {colaboradores.map((c) => (
                      <SelectItem key={c.id} value={c.id}>
                        {c.nome}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="ev-desc">Descrição</Label>
              <Textarea
                id="ev-desc"
                value={form.descricao}
                onChange={(e) => setForm((p) => ({ ...p, descricao: e.target.value }))}
                rows={2}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Repetir</Label>
                <Select
                  value={form.repetirFrequencia}
                  onValueChange={(v) =>
                    setForm((p) => ({
                      ...p,
                      repetirFrequencia: v as AgendaRecorrenciaFrequencia | "nenhuma",
                    }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="nenhuma">Não repetir</SelectItem>
                    <SelectItem value="diaria">Diariamente</SelectItem>
                    <SelectItem value="semanal">Semanalmente</SelectItem>
                    <SelectItem value="mensal">Mensalmente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              {form.repetirFrequencia !== "nenhuma" && (
                <div>
                  <Label htmlFor="ev-repetir-vezes">Quantas vezes</Label>
                  <Input
                    id="ev-repetir-vezes"
                    type="number"
                    min={2}
                    max={52}
                    value={form.repetirVezes}
                    onChange={(e) => setForm((p) => ({ ...p, repetirVezes: e.target.value }))}
                  />
                </div>
              )}
            </div>
            <div>
              <Label htmlFor="ev-lembrete">Lembrete (minutos antes)</Label>
              <Input
                id="ev-lembrete"
                type="number"
                min={1}
                placeholder="Ex.: 30"
                value={form.lembrete_minutos_antes}
                onChange={(e) => setForm((p) => ({ ...p, lembrete_minutos_antes: e.target.value }))}
              />
              <p className="text-[11px] text-muted-foreground mt-1">
                Destaca o evento na agenda quando o horário se aproxima — o sistema ainda não envia
                notificação por push, e-mail ou WhatsApp.
              </p>
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancelar
              </Button>
              <Button type="submit">Criar</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>

      {/* Detalhe / status do evento */}
      <Dialog open={!!selectedEvent} onOpenChange={(o) => !o && setSelectedEvent(null)}>
        <DialogContent>
          {selectedEvent && (
            <>
              <DialogHeader>
                <DialogTitle>{selectedEvent.titulo}</DialogTitle>
              </DialogHeader>
              <div className="space-y-3">
                <div className="flex items-center gap-2">
                  <Badge
                    variant="outline"
                    className={cn("text-xs", TIPO_COLOR[selectedEvent.tipo])}
                  >
                    {TIPO_LABEL[selectedEvent.tipo]}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(selectedEvent.data_inicio), "dd/MM/yyyy 'às' HH:mm")}
                  </span>
                </div>
                {selectedEvent.descricao && <p className="text-sm">{selectedEvent.descricao}</p>}
                <div className="flex gap-2 pt-2">
                  {selectedEvent.status !== "concluido" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        updateStatus({ id: selectedEvent.id, status: "concluido" });
                        setSelectedEvent(null);
                      }}
                    >
                      Marcar concluído
                    </Button>
                  )}
                  {selectedEvent.status !== "cancelado" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        updateStatus({ id: selectedEvent.id, status: "cancelado" });
                        setSelectedEvent(null);
                      }}
                    >
                      Cancelar
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-destructive ml-auto"
                    onClick={() => {
                      remove(selectedEvent.id);
                      setSelectedEvent(null);
                    }}
                  >
                    Excluir
                  </Button>
                </div>
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
