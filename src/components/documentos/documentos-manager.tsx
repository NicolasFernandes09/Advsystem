import { useMemo, useState } from "react";
import {
  FileText,
  Upload,
  Download,
  Trash2,
  Search,
  CheckCircle2,
  XCircle,
  Clock,
  FileCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useClientes } from "@/hooks/use-clientes";
import { useCasosSm } from "@/hooks/use-casos-sm";
import { useDocumentos, uploadDocumentoFile, getDocumentoSignedUrl } from "@/hooks/use-documentos";
import { SM_CHECKLIST_ITEMS } from "@/lib/sm-types";
import type { DocumentoStatus } from "@/lib/types";
import { toast } from "sonner";

const STATUS_CONFIG: Record<DocumentoStatus, { label: string; color: string; icon: typeof Clock }> =
  {
    pendente: {
      label: "Pendente",
      color: "bg-muted text-muted-foreground border-border",
      icon: Clock,
    },
    recebido: {
      label: "Recebido",
      color: "bg-blue-500/10 text-blue-700 border-blue-200",
      icon: FileCheck,
    },
    aprovado: {
      label: "Aprovado",
      color: "bg-emerald-500/10 text-emerald-700 border-emerald-200",
      icon: CheckCircle2,
    },
    rejeitado: {
      label: "Rejeitado",
      color: "bg-red-500/10 text-red-700 border-red-200",
      icon: XCircle,
    },
  };

function ClientePicker({ onSelect }: { onSelect: (id: string) => void }) {
  const { clientes, loading } = useClientes();
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    if (!search) return clientes;
    const q = search.toLowerCase();
    return clientes.filter((c) => c.nome.toLowerCase().includes(q) || c.cpf?.includes(q));
  }, [clientes, search]);

  if (loading)
    return (
      <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
    );

  return (
    <div>
      <div className="relative mb-4 max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          placeholder="Buscar cliente por nome ou CPF..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {filtered.map((c) => (
          <Card
            key={c.id}
            className="cursor-pointer hover:border-primary/40 hover:shadow-md transition-all"
            onClick={() => onSelect(c.id)}
          >
            <CardContent className="p-4">
              <p className="text-sm font-medium truncate">{c.nome}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{c.cpf || "CPF não informado"}</p>
            </CardContent>
          </Card>
        ))}
        {filtered.length === 0 && (
          <p className="text-sm text-muted-foreground col-span-full text-center py-8">
            Nenhum cliente encontrado
          </p>
        )}
      </div>
    </div>
  );
}

interface DocumentosManagerProps {
  clienteId?: string;
  onBack?: () => void;
}

export function DocumentosManager({ clienteId: fixedClienteId, onBack }: DocumentosManagerProps) {
  const [internalClienteId, setInternalClienteId] = useState<string | null>(null);
  const clienteId = fixedClienteId ?? internalClienteId;

  const { clientes } = useClientes();
  const { casos } = useCasosSm();
  const [casoId, setCasoId] = useState<string>("");
  const [showUpload, setShowUpload] = useState(false);
  const [uploadForm, setUploadForm] = useState({ nome: "", tipo_documento: "", observacao: "" });
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const { documentos, loading, create, updateStatus, remove } = useDocumentos({
    clienteId: clienteId ?? undefined,
    casoId: casoId || undefined,
  });

  const cliente = clientes.find((c) => c.id === clienteId);
  const casosDoCliente = casos.filter((c) => c.cliente_id === clienteId);

  if (!clienteId) {
    return (
      <div>
        <div className="mb-6">
          <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground">
            Documentos
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Selecione um cliente para ver o checklist e gerenciar documentos
          </p>
        </div>
        <ClientePicker onSelect={setInternalClienteId} />
      </div>
    );
  }

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!clienteId || !uploadForm.nome.trim()) return;
    setUploading(true);
    try {
      let arquivo_url: string | null = null;
      if (file) arquivo_url = await uploadDocumentoFile(clienteId, file);
      create({
        cliente_id: clienteId,
        caso_id: casoId || null,
        nome: uploadForm.nome,
        tipo_documento: uploadForm.tipo_documento || null,
        observacao: uploadForm.observacao || null,
        arquivo_url,
      });
      setUploadForm({ nome: "", tipo_documento: "", observacao: "" });
      setFile(null);
      setShowUpload(false);
    } catch (err) {
      toast.error("Erro ao enviar arquivo");
      console.error(err);
    } finally {
      setUploading(false);
    }
  }

  async function handleDownload(path: string) {
    try {
      const url = await getDocumentoSignedUrl(path);
      window.open(url, "_blank");
    } catch (err) {
      toast.error("Erro ao gerar link de download");
      console.error(err);
    }
  }

  return (
    <div>
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6">
        <div>
          {onBack || !fixedClienteId ? (
            <Button
              variant="ghost"
              size="sm"
              className="-ml-2 mb-1"
              onClick={() => (onBack ? onBack() : setInternalClienteId(null))}
            >
              ← Trocar cliente
            </Button>
          ) : null}
          <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground">
            Documentos — {cliente?.nome}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            {documentos.length} documento(s) registrado(s)
          </p>
        </div>
        <div className="flex items-center gap-2">
          {casosDoCliente.length > 0 && (
            <Select value={casoId} onValueChange={setCasoId}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Todos os casos" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">Todos os casos</SelectItem>
                {casosDoCliente.map((c) => (
                  <SelectItem key={c.id} value={c.id}>
                    {c.tese || "Caso SM"} — {new Date(c.data_entrada).toLocaleDateString("pt-BR")}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
          <Button size="sm" onClick={() => setShowUpload(true)} className="gap-1.5">
            <Upload className="h-4 w-4" />
            Enviar documento
          </Button>
        </div>
      </div>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Checklist Obrigatório</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            {SM_CHECKLIST_ITEMS.map((item) => {
              const doc = documentos.find((d) => d.tipo_documento === item.key);
              const status = doc?.status;
              const config = status ? STATUS_CONFIG[status] : null;
              return (
                <div
                  key={item.key}
                  className="flex items-center justify-between p-2.5 rounded-lg border border-border/60 bg-muted/10"
                >
                  <div className="flex items-center gap-2">
                    <div
                      className={cn(
                        "w-2 h-2 rounded-full",
                        doc
                          ? status === "aprovado"
                            ? "bg-emerald-500"
                            : status === "rejeitado"
                              ? "bg-red-500"
                              : "bg-blue-500"
                          : item.obrigatorio
                            ? "bg-red-400"
                            : "bg-muted-foreground/30",
                      )}
                    />
                    <span className="text-sm">{item.label}</span>
                    {item.obrigatorio && (
                      <Badge variant="outline" className="text-[8px] h-4 px-1">
                        Obrigatório
                      </Badge>
                    )}
                  </div>
                  <Badge variant="outline" className={cn("text-[10px]", config?.color)}>
                    {config?.label ?? "Não enviado"}
                  </Badge>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Todos os Documentos</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
          ) : documentos.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-muted-foreground">
              <FileText className="h-8 w-8 mb-3 opacity-40" />
              <p className="text-sm">Nenhum documento enviado ainda</p>
            </div>
          ) : (
            <div className="space-y-2">
              {documentos.map((doc) => {
                const config = STATUS_CONFIG[doc.status];
                return (
                  <div
                    key={doc.id}
                    className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-3 rounded-lg border border-border/60"
                  >
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{doc.nome}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {doc.tipo_documento || "sem tipo"} ·{" "}
                        {new Date(doc.created_at).toLocaleDateString("pt-BR")}
                      </p>
                      {doc.observacao && (
                        <p className="text-[11px] text-muted-foreground mt-0.5">{doc.observacao}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Select
                        value={doc.status}
                        onValueChange={(v) =>
                          updateStatus({
                            id: doc.id,
                            status: v as DocumentoStatus,
                            clienteId: doc.cliente_id,
                            nomeDocumento: doc.nome,
                          })
                        }
                      >
                        <SelectTrigger className={cn("h-8 w-32 text-xs", config.color)}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {(Object.keys(STATUS_CONFIG) as DocumentoStatus[]).map((s) => (
                            <SelectItem key={s} value={s}>
                              {STATUS_CONFIG[s].label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {doc.arquivo_url && (
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-8 w-8"
                          onClick={() => handleDownload(doc.arquivo_url!)}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 text-destructive"
                        onClick={() => remove(doc.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={showUpload} onOpenChange={setShowUpload}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Enviar Documento</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleUpload} className="space-y-4">
            <div>
              <Label>Tipo de documento</Label>
              <Select
                value={uploadForm.tipo_documento}
                onValueChange={(v) => {
                  setUploadForm((p) => ({
                    ...p,
                    tipo_documento: v,
                    nome: p.nome || (SM_CHECKLIST_ITEMS.find((i) => i.key === v)?.label ?? ""),
                  }));
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione (opcional)" />
                </SelectTrigger>
                <SelectContent>
                  {SM_CHECKLIST_ITEMS.map((item) => (
                    <SelectItem key={item.key} value={item.key}>
                      {item.label}
                    </SelectItem>
                  ))}
                  <SelectItem value="outro">Outro</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label htmlFor="doc-nome">Nome do documento *</Label>
              <Input
                id="doc-nome"
                value={uploadForm.nome}
                onChange={(e) => setUploadForm((p) => ({ ...p, nome: e.target.value }))}
                required
              />
            </div>
            <div>
              <Label htmlFor="doc-arquivo">Arquivo</Label>
              <Input
                id="doc-arquivo"
                type="file"
                onChange={(e) => setFile(e.target.files?.[0] ?? null)}
              />
            </div>
            <div>
              <Label htmlFor="doc-obs">Observação</Label>
              <Textarea
                id="doc-obs"
                value={uploadForm.observacao}
                onChange={(e) => setUploadForm((p) => ({ ...p, observacao: e.target.value }))}
                rows={2}
              />
            </div>
            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setShowUpload(false)}>
                Cancelar
              </Button>
              <Button type="submit" disabled={uploading}>
                {uploading ? "Enviando..." : "Salvar"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
