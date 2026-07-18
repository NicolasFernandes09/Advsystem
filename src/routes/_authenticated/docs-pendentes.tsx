import { createFileRoute } from "@tanstack/react-router";
import { FileClock, Download } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDocumentos, getDocumentoSignedUrl } from "@/hooks/use-documentos";
import type { DocumentoStatus } from "@/lib/types";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/docs-pendentes")({
  component: DocsPendentesPage,
});

function DocsPendentesPage() {
  const { documentos, loading, updateStatus, page, setPage, count, pageSize } = useDocumentos({
    status: "pendente",
  });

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
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <FileClock className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground">
            Documentos Pendentes
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {count} documento(s) aguardando envio ou análise, de todos os clientes
          </p>
        </div>
      </div>

      {loading ? (
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
      ) : documentos.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-sm text-muted-foreground">
            Nenhum documento pendente 🎉
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {documentos.map((doc) => (
            <div
              key={doc.id}
              className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 p-3.5 rounded-xl border border-border/60 bg-card"
            >
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{doc.nome}</p>
                <p className="text-[11px] text-muted-foreground">
                  {doc.cliente?.nome ?? "—"} · {doc.tipo_documento || "sem tipo"} ·{" "}
                  {new Date(doc.created_at).toLocaleDateString("pt-BR")}
                </p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <Badge variant="outline" className="text-[10px]">
                  Pendente
                </Badge>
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
                  <SelectTrigger className="h-8 w-32 text-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="pendente">Pendente</SelectItem>
                    <SelectItem value="recebido">Recebido</SelectItem>
                    <SelectItem value="aprovado">Aprovado</SelectItem>
                    <SelectItem value="rejeitado">Rejeitado</SelectItem>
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
              </div>
            </div>
          ))}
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
    </div>
  );
}
