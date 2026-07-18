import { createFileRoute } from "@tanstack/react-router";
import { useSmClientes } from "@/hooks/use-sm-clientes";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Search, User, Calendar } from "lucide-react";

export const Route = createFileRoute("/_authenticated/sm-analise")({
  component: SmAnalisePage,
});

function SmAnalisePage() {
  const { clientes, loading } = useSmClientes();
  const emAnalise = useMemo(
    () => clientes.filter((c) => c.pipeline_stage === "em_analise_inss"),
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
        <h1 className="font-heading text-2xl font-normal tracking-tight">Em Análise INSS</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {emAnalise.length} casos aguardando análise
        </p>
      </div>
      <div className="space-y-2">
        {emAnalise.map((c) => (
          <Card key={c.id} className="border-border/60">
            <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <div className="flex-1">
                <h3 className="text-sm font-medium">{c.nome}</h3>
                <div className="flex flex-wrap gap-3 mt-1 text-[11px] text-muted-foreground">
                  {c.tese && <span>{c.tese}</span>}
                  {c.numero_protocolo && <span>Protocolo: {c.numero_protocolo}</span>}
                  {c.responsavel && (
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {c.responsavel}
                    </span>
                  )}
                </div>
              </div>
              <span className="text-[10px] text-muted-foreground flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {new Date(c.data_entrada).toLocaleDateString("pt-BR")}
              </span>
            </CardContent>
          </Card>
        ))}
        {emAnalise.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-16">Nenhum caso em análise</p>
        )}
      </div>
    </div>
  );
}
