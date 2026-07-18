import { createFileRoute } from "@tanstack/react-router";
import { useSmClientes } from "@/hooks/use-sm-clientes";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { FileStack, Calendar, MapPin, User } from "lucide-react";
import { SM_ALL_STAGES } from "@/lib/sm-types";

export const Route = createFileRoute("/_authenticated/sm-protocolos")({
  component: SmProtocolosPage,
});

function SmProtocolosPage() {
  const { clientes, loading } = useSmClientes();
  const protocolados = useMemo(() => clientes.filter((c) => c.numero_protocolo), [clientes]);

  if (loading)
    return (
      <div className="flex items-center justify-center flex-1 p-10">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-normal tracking-tight">Protocolos</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {protocolados.length} protocolos realizados
        </p>
      </div>
      <div className="space-y-2">
        {protocolados.map((c) => {
          const stage = SM_ALL_STAGES.find((s) => s.id === c.pipeline_stage);
          return (
            <Card key={c.id} className="border-border/60">
              <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                <div className="flex-1">
                  <h3 className="text-sm font-medium">{c.nome}</h3>
                  <div className="flex flex-wrap gap-3 mt-1 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <FileStack className="h-3 w-3" />
                      {c.numero_protocolo}
                    </span>
                    {c.data_protocolo && (
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {c.data_protocolo}
                      </span>
                    )}
                    {c.responsavel && (
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" />
                        {c.responsavel}
                      </span>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {stage && (
                    <Badge variant="outline" className="text-[10px]">
                      {stage.label}
                    </Badge>
                  )}
                  {c.status_inss && (
                    <Badge variant="outline" className="text-[10px]">
                      {c.status_inss}
                    </Badge>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
        {protocolados.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-16">
            Nenhum protocolo registrado
          </p>
        )}
      </div>
    </div>
  );
}
