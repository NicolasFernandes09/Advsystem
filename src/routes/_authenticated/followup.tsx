import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import {
  PhoneCall,
  Plus,
  MessageCircle,
  Phone,
  Mail,
  CheckCircle2,
  XCircle,
  Clock,
} from "lucide-react";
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
import { useFollowups } from "@/hooks/use-followups";
import { useClientes } from "@/hooks/use-clientes";
import { whatsappProvider } from "@/services/whatsapp";
import { toast } from "sonner";
import type { FollowupStatus, FollowupTipo } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/followup")({
  component: FollowupPage,
});

const TIPO_ICON: Record<FollowupTipo, typeof Phone> = {
  whatsapp: MessageCircle,
  ligacao: Phone,
  email: Mail,
};
const TIPO_LABEL: Record<FollowupTipo, string> = {
  whatsapp: "WhatsApp",
  ligacao: "Ligação",
  email: "E-mail",
};

function FollowupPage() {
  const [tab, setTab] = useState<FollowupStatus>("pendente");
  const { followups, loading, create, markExecuted, cancel, count, page, setPage, pageSize } =
    useFollowups(tab);
  const { clientes } = useClientes();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    cliente_id: "",
    tipo: "whatsapp" as FollowupTipo,
    mensagem: "",
    data_agendada: new Date().toISOString().slice(0, 16),
  });

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.cliente_id) return;
    create({
      cliente_id: form.cliente_id,
      tipo: form.tipo,
      mensagem: form.mensagem || null,
      data_agendada: new Date(form.data_agendada).toISOString(),
    });
    setForm({
      cliente_id: "",
      tipo: "whatsapp",
      mensagem: "",
      data_agendada: new Date().toISOString().slice(0, 16),
    });
    setShowForm(false);
  }

  async function handleEnfileirar(clienteId: string, mensagem: string) {
    try {
      await whatsappProvider.enviar({ clienteId, mensagem });
      toast.success("Mensagem colocada na fila (Central de Mensagens)");
    } catch (err) {
      toast.error("Erro ao enfileirar mensagem");
      console.error(err);
    }
  }

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground flex items-center gap-2">
            <PhoneCall className="h-5 w-5 text-primary" />
            Follow-up
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Acompanhamento e recontato de clientes
          </p>
        </div>
        <Button size="sm" onClick={() => setShowForm(true)} className="gap-1.5">
          <Plus className="h-4 w-4" />
          Agendar Follow-up
        </Button>
      </div>

      <div className="flex gap-1.5 mb-5">
        {(["pendente", "executado", "cancelado"] as FollowupStatus[]).map((s) => (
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
            {s === "pendente" ? "Pendentes" : s === "executado" ? "Executados" : "Cancelados"}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
      ) : followups.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-sm text-muted-foreground">
            Nenhum follow-up{" "}
            {tab === "pendente" ? "pendente" : tab === "executado" ? "executado" : "cancelado"}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {followups.map((f) => {
            const Icon = TIPO_ICON[f.tipo];
            const atrasado = f.status === "pendente" && new Date(f.data_agendada) < new Date();
            return (
              <div
                key={f.id}
                className={cn(
                  "flex flex-col sm:flex-row sm:items-center gap-3 p-3.5 rounded-xl border bg-card",
                  atrasado ? "border-red-300 bg-red-50/30" : "border-border/60",
                )}
              >
                <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Icon className="h-4 w-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{f.cliente?.nome ?? "—"}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {TIPO_LABEL[f.tipo]} · {new Date(f.data_agendada).toLocaleString("pt-BR")}
                    {atrasado && <span className="text-red-600 font-medium"> · atrasado</span>}
                  </p>
                  {f.mensagem && <p className="text-xs text-foreground/80 mt-1">{f.mensagem}</p>}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  {f.tipo === "whatsapp" && f.cliente?.whatsapp && (
                    <a
                      href={`https://wa.me/55${f.cliente.whatsapp.replace(/\D/g, "")}`}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Button variant="outline" size="sm" className="gap-1.5">
                        <MessageCircle className="h-3.5 w-3.5" />
                        Abrir
                      </Button>
                    </a>
                  )}
                  {f.tipo === "whatsapp" && f.mensagem && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="gap-1.5"
                      onClick={() => handleEnfileirar(f.cliente_id, f.mensagem!)}
                    >
                      Enfileirar
                    </Button>
                  )}
                  {f.tipo === "ligacao" && f.cliente?.telefone && (
                    <a href={`tel:${f.cliente.telefone}`}>
                      <Button variant="outline" size="sm" className="gap-1.5">
                        <Phone className="h-3.5 w-3.5" />
                        Ligar
                      </Button>
                    </a>
                  )}
                  {f.status === "pendente" && (
                    <>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="gap-1.5 text-emerald-600"
                        onClick={() => markExecuted(f.id)}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        Concluir
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="gap-1.5 text-muted-foreground"
                        onClick={() => cancel(f.id)}
                      >
                        <XCircle className="h-4 w-4" />
                        Cancelar
                      </Button>
                    </>
                  )}
                  {f.status === "executado" && (
                    <Badge variant="outline" className="text-[10px] gap-1">
                      <Clock className="h-3 w-3" />
                      {f.executado_em && new Date(f.executado_em).toLocaleDateString("pt-BR")}
                    </Badge>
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
            <DialogTitle>Agendar Follow-up</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Cliente *</Label>
              <Select
                value={form.cliente_id}
                onValueChange={(v) => setForm((p) => ({ ...p, cliente_id: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione um cliente" />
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
              <Label>Tipo</Label>
              <Select
                value={form.tipo}
                onValueChange={(v) => setForm((p) => ({ ...p, tipo: v as FollowupTipo }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="whatsapp">WhatsApp</SelectItem>
                  <SelectItem value="ligacao">Ligação</SelectItem>
                  <SelectItem value="email">E-mail</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="fu-data">Data agendada</Label>
              <Input
                id="fu-data"
                type="datetime-local"
                value={form.data_agendada}
                onChange={(e) => setForm((p) => ({ ...p, data_agendada: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="fu-msg">Mensagem / roteiro</Label>
              <Textarea
                id="fu-msg"
                value={form.mensagem}
                onChange={(e) => setForm((p) => ({ ...p, mensagem: e.target.value }))}
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowForm(false)}>
                Cancelar
              </Button>
              <Button type="submit">Agendar</Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
