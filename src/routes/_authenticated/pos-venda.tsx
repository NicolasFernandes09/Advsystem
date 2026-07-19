import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { HeartHandshake, Calendar, MessageCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
import { useCasosSm } from "@/hooks/use-casos-sm";
import { useFollowups } from "@/hooks/use-followups";
import { SM_ALL_STAGES } from "@/lib/sm-types";
import type { FollowupTipo } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/pos-venda")({
  component: PosVendaPage,
});

// "Pós-concessão" já é um grupo existente em SM_PIPELINE_GROUPS (sm-types.ts)
// — reaproveitado aqui em vez de inventar um novo critério: são exatamente
// os casos que já passaram pela concessão e estão em implantação, pagamento,
// honorários ou arquivados, isto é, o momento certo para um contato de
// satisfação/indicação em vez de acompanhamento processual.
const POS_CONCESSAO_STAGES = new Set(["implantacao", "pagamento", "honorarios", "arquivado"]);
const STAGE_LABELS = Object.fromEntries(SM_ALL_STAGES.map((s) => [s.id, s.label]));

function PosVendaPage() {
  const { casos, loading } = useCasosSm();
  const { create: createFollowup } = useFollowups();
  const [dialogCaso, setDialogCaso] = useState<{
    id: string;
    clienteId: string;
    nome: string;
  } | null>(null);
  const [form, setForm] = useState({
    tipo: "whatsapp" as FollowupTipo,
    mensagem: "",
    data_agendada: "",
  });

  const casosPosVenda = useMemo(
    () =>
      casos
        .filter((c) => POS_CONCESSAO_STAGES.has(c.pipeline_stage))
        .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime()),
    [casos],
  );

  function openDialog(casoId: string, clienteId: string, nome: string) {
    setDialogCaso({ id: casoId, clienteId, nome });
    setForm({ tipo: "whatsapp", mensagem: "", data_agendada: "" });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!dialogCaso || !form.data_agendada) return;
    createFollowup({
      cliente_id: dialogCaso.clienteId,
      caso_id: dialogCaso.id,
      tipo: form.tipo,
      mensagem: form.mensagem || null,
      data_agendada: new Date(form.data_agendada).toISOString(),
    });
    setDialogCaso(null);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center flex-1 p-10">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground flex items-center gap-2">
          <HeartHandshake className="h-5 w-5 text-primary" />
          Pós-venda
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {casosPosVenda.length} caso(s) em implantação, pagamento, honorários ou arquivados —
          candidatos a contato de satisfação e indicação
        </p>
      </div>

      {casosPosVenda.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-sm text-muted-foreground">
            Nenhum caso concluído aguardando contato de pós-venda
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {casosPosVenda.map((c) => (
            <Card key={c.id} className="border-border/60">
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-medium">{c.cliente?.nome ?? "—"}</h3>
                    <Badge variant="outline" className="text-[10px]">
                      {STAGE_LABELS[c.pipeline_stage] ?? c.pipeline_stage}
                    </Badge>
                  </div>
                  <div className="flex flex-wrap gap-3 mt-1.5 text-[11px] text-muted-foreground">
                    {c.data_concessao && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Concedido em {new Date(c.data_concessao).toLocaleDateString("pt-BR")}
                      </span>
                    )}
                    {c.cliente?.telefone && <span>{c.cliente.telefone}</span>}
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1.5 flex-shrink-0"
                  onClick={() => openDialog(c.id, c.cliente_id, c.cliente?.nome ?? "Cliente")}
                >
                  <MessageCircle className="h-3.5 w-3.5" />
                  Agendar contato
                </Button>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={!!dialogCaso} onOpenChange={(open) => !open && setDialogCaso(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Contato de pós-venda — {dialogCaso?.nome}</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label>Canal</Label>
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
                <Label htmlFor="pv-data">Data</Label>
                <Input
                  id="pv-data"
                  type="datetime-local"
                  value={form.data_agendada}
                  onChange={(e) => setForm((p) => ({ ...p, data_agendada: e.target.value }))}
                  required
                />
              </div>
            </div>
            <div>
              <Label htmlFor="pv-mensagem">Mensagem / roteiro</Label>
              <Textarea
                id="pv-mensagem"
                placeholder="Ex.: perguntar satisfação com o atendimento e pedir indicação"
                value={form.mensagem}
                onChange={(e) => setForm((p) => ({ ...p, mensagem: e.target.value }))}
                rows={3}
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogCaso(null)}>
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
