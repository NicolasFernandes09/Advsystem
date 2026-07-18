import { useState } from "react";
import { FileSignature, Plus, FileDown, Upload, Send, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";
import { useContratos, getContratoSignedUrl } from "@/hooks/use-contratos";
import { useClientes } from "@/hooks/use-clientes";
import { gerarContratoPdf, nomeArquivoContrato, baixarPdf } from "@/lib/contrato-pdf";
import type { ContratoStatus } from "@/lib/types";
import { toast } from "sonner";

const STATUS_CONFIG: Record<ContratoStatus, { label: string; color: string }> = {
  rascunho: { label: "Rascunho", color: "bg-muted text-muted-foreground border-border" },
  enviado: { label: "Enviado", color: "bg-amber-500/10 text-amber-700 border-amber-200" },
  assinado: { label: "Assinado", color: "bg-emerald-500/10 text-emerald-700 border-emerald-200" },
};

interface ContratosManagerProps {
  statusFilter?: ContratoStatus;
  title?: string;
  description?: string;
}

export function ContratosManager({
  statusFilter,
  title = "Contratos",
  description = "Gestão de contratos e propostas de honorários",
}: ContratosManagerProps) {
  const { contratos, loading, create, updateStatus, attachFile, count, page, setPage, pageSize } =
    useContratos();
  const { clientes } = useClientes();
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ cliente_id: "", tipo_contrato: "honorarios" });
  const [gerando, setGerando] = useState<string | null>(null);

  const filtered = statusFilter ? contratos.filter((c) => c.status === statusFilter) : contratos;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.cliente_id) return;
    create({ cliente_id: form.cliente_id, tipo_contrato: form.tipo_contrato });
    setForm({ cliente_id: "", tipo_contrato: "honorarios" });
    setShowForm(false);
  }

  async function handleDownload(path: string) {
    try {
      const url = await getContratoSignedUrl(path);
      window.open(url, "_blank");
    } catch (err) {
      toast.error("Erro ao gerar link de download");
      console.error(err);
    }
  }

  async function handleGerar(contratoId: string, clienteId: string, tipoContrato: string) {
    const cliente = clientes.find((c) => c.id === clienteId);
    if (!cliente) {
      toast.error("Cliente não encontrado");
      return;
    }
    setGerando(contratoId);
    try {
      const bytes = await gerarContratoPdf(cliente, tipoContrato);
      const filename = nomeArquivoContrato(cliente, tipoContrato);
      baixarPdf(bytes, filename);
      attachFile({
        id: contratoId,
        file: new Blob([bytes as unknown as BlobPart], { type: "application/pdf" }),
        filename,
      });
    } catch (err) {
      toast.error("Erro ao gerar PDF do contrato");
      console.error(err);
    } finally {
      setGerando(null);
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div>
          <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground flex items-center gap-2">
            <FileSignature className="h-5 w-5 text-primary" />
            {title}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">{description}</p>
        </div>
        {!statusFilter && (
          <Button size="sm" onClick={() => setShowForm(true)} className="gap-1.5">
            <Plus className="h-4 w-4" />
            Novo Contrato
          </Button>
        )}
      </div>

      {loading ? (
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
      ) : filtered.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-sm text-muted-foreground">
            Nenhum contrato encontrado
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {filtered.map((c) => {
            const config = STATUS_CONFIG[c.status];
            return (
              <div
                key={c.id}
                className="flex flex-col sm:flex-row sm:items-center gap-3 p-3.5 rounded-xl border border-border/60 bg-card"
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{c.cliente?.nome ?? "—"}</p>
                  <p className="text-[11px] text-muted-foreground capitalize">
                    {c.tipo_contrato} · criado em{" "}
                    {new Date(c.created_at).toLocaleDateString("pt-BR")}
                    {c.data_assinatura &&
                      ` · assinado em ${new Date(c.data_assinatura).toLocaleDateString("pt-BR")}`}
                  </p>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Badge variant="outline" className={cn("text-[10px]", config.color)}>
                    {config.label}
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="gap-1.5"
                    disabled={gerando === c.id}
                    onClick={() => handleGerar(c.id, c.cliente_id, c.tipo_contrato)}
                  >
                    <FileDown className="h-3.5 w-3.5" />
                    {gerando === c.id ? "Gerando..." : "Gerar PDF"}
                  </Button>
                  <label className="inline-flex">
                    <input
                      type="file"
                      className="hidden"
                      accept="application/pdf"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) attachFile({ id: c.id, file: f });
                      }}
                    />
                    <span className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-md text-xs text-muted-foreground hover:bg-accent cursor-pointer">
                      <Upload className="h-3.5 w-3.5" />
                      Anexar
                    </span>
                  </label>
                  {c.arquivo_pdf && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDownload(c.arquivo_pdf!)}
                    >
                      Ver arquivo
                    </Button>
                  )}
                  {c.status === "rascunho" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5"
                      onClick={() =>
                        updateStatus({ id: c.id, status: "enviado", clienteId: c.cliente_id })
                      }
                    >
                      <Send className="h-3.5 w-3.5" />
                      Marcar enviado
                    </Button>
                  )}
                  {c.status === "enviado" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="gap-1.5 text-emerald-700"
                      onClick={() => updateStatus({ id: c.id, status: "assinado" })}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Marcar assinado
                    </Button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {!statusFilter && count > pageSize && (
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
            <DialogTitle>Novo Contrato</DialogTitle>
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
              <Label>Tipo de contrato</Label>
              <Select
                value={form.tipo_contrato}
                onValueChange={(v) => setForm((p) => ({ ...p, tipo_contrato: v }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="honorarios">Honorários</SelectItem>
                  <SelectItem value="procuracao">Procuração</SelectItem>
                  <SelectItem value="outro">Outro</SelectItem>
                </SelectContent>
              </Select>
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
