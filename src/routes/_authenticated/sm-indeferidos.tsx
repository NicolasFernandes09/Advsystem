import { createFileRoute } from "@tanstack/react-router";
import { useSmClientes } from "@/hooks/use-sm-clientes";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/_authenticated/sm-indeferidos")({
  component: SmIndeferidosPage,
});

function SmIndeferidosPage() {
  const { clientes, loading } = useSmClientes();
  const indeferidos = useMemo(
    () => clientes.filter((c) => c.pipeline_stage === "indeferido"),
    [clientes],
  );

  if (loading)
    return (
      <div className="flex items-center justify-center flex-1 p-10">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-normal tracking-tight">Indeferidos</h1>
        <p className="text-sm text-muted-foreground mt-1">{indeferidos.length} casos indeferidos</p>
      </div>
      <div className="space-y-2">
        {indeferidos.map((c) => (
          <Card key={c.id} className="border-border/60 border-red-200/50">
            <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <div className="flex-1">
                <h3 className="text-sm font-medium">{c.nome}</h3>
                <div className="flex flex-wrap gap-3 mt-1 text-[11px] text-muted-foreground">
                  {c.tese && <span>{c.tese}</span>}
                  {c.resultado_administrativo && <span>{c.resultado_administrativo}</span>}
                  {c.responsavel && <span>{c.responsavel}</span>}
                </div>
              </div>
              <Badge variant="outline" className="text-[10px] border-red-200 text-red-600">
                Indeferido
              </Badge>
            </CardContent>
          </Card>
        ))}
        {indeferidos.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-16">Nenhum caso indeferido</p>
        )}
      </div>
    </div>
  );
}
