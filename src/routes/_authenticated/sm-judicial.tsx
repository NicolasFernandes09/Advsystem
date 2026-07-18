import { createFileRoute } from "@tanstack/react-router";
import { useSmClientes } from "@/hooks/use-sm-clientes";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Scale } from "lucide-react";

export const Route = createFileRoute("/_authenticated/sm-judicial")({
  component: SmJudicialPage,
});

function SmJudicialPage() {
  const { clientes, loading } = useSmClientes();
  const judiciais = useMemo(
    () =>
      clientes.filter((c) =>
        ["judicial_inicial", "aguardando_sentenca", "judicial_recurso", "cumprimento"].includes(
          c.pipeline_stage,
        ),
      ),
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
        <h1 className="font-heading text-2xl font-normal tracking-tight">Judicial</h1>
        <p className="text-sm text-muted-foreground mt-1">{judiciais.length} casos judiciais</p>
      </div>
      <div className="space-y-2">
        {judiciais.map((c) => (
          <Card key={c.id} className="border-border/60">
            <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <div className="flex-1">
                <h3 className="text-sm font-medium">{c.nome}</h3>
                <div className="flex flex-wrap gap-3 mt-1 text-[11px] text-muted-foreground">
                  {c.processo_judicial && (
                    <span className="flex items-center gap-1">
                      <Scale className="h-3 w-3" />
                      {c.processo_judicial}
                    </span>
                  )}
                  {c.fase_judicial && <span>{c.fase_judicial}</span>}
                  {c.tese && <span>{c.tese}</span>}
                </div>
              </div>
              <Badge variant="outline" className="text-[10px] capitalize">
                {c.pipeline_stage.replace(/_/g, " ").replace("judicial ", "")}
              </Badge>
            </CardContent>
          </Card>
        ))}
        {judiciais.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-16">Nenhum caso judicial</p>
        )}
      </div>
    </div>
  );
}
