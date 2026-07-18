import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { ListTodo, Plus, CheckCircle2, Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
import { useTarefas } from "@/hooks/use-tarefas";
import { useColaboradores } from "@/hooks/use-colaboradores";
import type { TarefaPrioridade, TarefaStatus } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/tarefas")({
  component: TarefasPage,
});

const PRIORIDADE_COLOR: Record<TarefaPrioridade, string> = {
  baixa: "bg-muted text-muted-foreground border-border",
  media: "bg-blue-500/10 text-blue-700 border-blue-200",
  alta: "bg-amber-500/10 text-amber-700 border-amber-200",
  urgente: "bg-red-500/10 text-red-700 border-red-200",
};
const PRIORIDADE_LABEL: Record<TarefaPrioridade, string> = {
  baixa: "Baixa",
  media: "Média",
  alta: "Alta",
  urgente: "Urgente",
};
const STATUS_LABEL: Record<TarefaStatus, string> = {
  pendente: "Pendente",
  em_andamento: "Em andamento",
  concluida: "Concluída",
  cancelada: "Cancelada",
};

function TarefasPage() {
  const [tab, setTab] = useState<TarefaStatus>("pendente");
  const { tarefas, loading, create, updateStatus, count, page, setPage, pageSize } = useTarefas({
    status: tab,
  });
  const { colaboradores } = useColaboradores();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    titulo: "",
    descricao: "",
    responsavel_id: "",
    prazo: "",
    prioridade: "media" as TarefaPrioridade,
  });

  const resumo = useMemo(() => {
    const hoje = new Date().toISOString().slice(0, 10);
    const atrasadas = tarefas.filter(
      (t) => t.status !== "concluida" && t.status !== "cancelada" && t.prazo && t.prazo < hoje,
    ).length;
    return { total: count, atrasadas };
  }, [tarefas, count]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.titulo.trim()) return;
    create({
      titulo: form.titulo,
      descricao: form.descricao || null,
      responsavel_id: form.responsavel_id || null,
      prazo: form.prazo || null,
      prioridade: form.prioridade,
    });
    setForm({ titulo: "", descricao: "", responsavel_id: "", prazo: "", prioridade: "media" });
    setShowForm(false);
  }

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-5">
        <div>
          <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground flex items-center gap-2">
            <ListTodo className="h-5 w-5 text-primary" />
            Tarefas
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Gestão de tarefas e atividades da equipe
          </p>
        </div>
        <Button size="sm" onClick={() => setShowForm(true)} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Nova Tarefa
        </Button>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mb-5">
        <Card>
          <CardContent className="p-3.5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <ListTodo className="h-4 w-4 text-primary" />
            </div>
            <div>
              <div className="text-lg font-semibold">{resumo.total}</div>
              <div className="text-[10px] text-muted-foreground">Nesta aba</div>
            </div>
          </CardContent>
        </Card>
        <Card className={cn(resumo.atrasadas > 0 && "border-red-300/50")}>
          <CardContent className="p-3.5 flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-red-50 flex items-center justify-center">
              <AlertTriangle className="h-4 w-4 text-red-500" />
            </div>
            <div>
              <div className="text-lg font-semibold">{resumo.atrasadas}</div>
              <div className="text-[10px] text-muted-foreground">Atrasadas</div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex gap-1.5 mb-4">
        {(["pendente", "em_andamento", "concluida", "cancelada"] as TarefaStatus[]).map((s) => (
          <button
            key={s}
            onClick={() => {
              setTab(s);
              setPage(0);
            }}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
              tab === s
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/40 text-muted-foreground hover:bg-muted",
            )}
          >
            {STATUS_LABEL[s]}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
      ) : tarefas.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-sm text-muted-foreground">
            Nenhuma tarefa {STATUS_LABEL[tab].toLowerCase()}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {tarefas.map((t) => {
            const hoje = new Date().toISOString().slice(0, 10);
            const atrasada =
              t.status !== "concluida" && t.status !== "cancelada" && !!t.prazo && t.prazo < hoje;
            return (
              <div
                key={t.id}
                className={cn(
                  "flex flex-col sm:flex-row sm:items-center gap-3 p-3.5 rounded-xl border bg-card",
                  atrasada ? "border-red-300 bg-red-50/30" : "border-border/60",
                )}
              >
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium truncate">{t.titulo}</p>
                    <Badge
                      variant="outline"
                      className={cn("text-[10px]", PRIORIDADE_COLOR[t.prioridade])}
                    >
                      {PRIORIDADE_LABEL[t.prioridade]}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 mt-1 text-[11px] text-muted-foreground">
                    {t.prazo && (
                      <span
                        className={cn(
                          "flex items-center gap-1",
                          atrasada && "text-red-600 font-medium",
                        )}
                      >
                        <Clock className="h-3 w-3" />
                        {new Date(t.prazo + "T00:00:00").toLocaleDateString("pt-BR")}
                        {atrasada && " · atrasada"}
                      </span>
                    )}
                    {t.responsavel?.nome && <span>{t.responsavel.nome}</span>}
                    {t.cliente?.nome && <span>{t.cliente.nome}</span>}
                  </div>
                  {t.descricao && <p className="text-xs text-foreground/80 mt-1">{t.descricao}</p>}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {t.status === "pendente" && (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus({ id: t.id, status: "em_andamento" })}
                    >
                      Iniciar
                    </Button>
                  )}
                  {(t.status === "pendente" || t.status === "em_andamento") && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5 text-emerald-700"
                      onClick={() => updateStatus({ id: t.id, status: "concluida" })}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Concluir
                    </Button>
                  )}
                  {t.status !== "cancelada" && t.status !== "concluida" && (
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-muted-foreground"
                      onClick={() => updateStatus({ id: t.id, status: "cancelada" })}
                    >
                      Cancelar
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {count > pageSize && (
        <div className="flex items-center justify-center gap-3 mt-6">
          <Button
            variant="outline"
            size="sm"
            disabled={page === 0}
            onClick={() => setPage((p) => Math.max(0, p - 1))}
          >
            Anterior
          </Button>
          <span className="text-xs text-muted-foreground">
            Página {page + 1} de {Math.ceil(count / pageSize)}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={(page + 1) * pageSize >= count}
            onClick={() => setPage((p) => p + 1)}
          >
            Próxima
          </Button>
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Nova Tarefa</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="tarefa-titulo">Título *</Label>
              <Input
                id="tarefa-titulo"
                value={form.titulo}
                onChange={(e) => setForm((p) => ({ ...p, titulo: e.target.value }))}
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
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
              <div>
                <Label>Prioridade</Label>
                <Select
                  value={form.prioridade}
                  onValueChange={(v) =>
                    setForm((p) => ({ ...p, prioridade: v as TarefaPrioridade }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="baixa">Baixa</SelectItem>
                    <SelectItem value="media">Média</SelectItem>
                    <SelectItem value="alta">Alta</SelectItem>
                    <SelectItem value="urgente">Urgente</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div>
              <Label htmlFor="tarefa-prazo">Prazo</Label>
              <Input
                id="tarefa-prazo"
                type="date"
                value={form.prazo}
                onChange={(e) => setForm((p) => ({ ...p, prazo: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="tarefa-desc">Descrição</Label>
              <Textarea
                id="tarefa-desc"
                value={form.descricao}
                onChange={(e) => setForm((p) => ({ ...p, descricao: e.target.value }))}
                rows={3}
              />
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
    </div>
  );
}
