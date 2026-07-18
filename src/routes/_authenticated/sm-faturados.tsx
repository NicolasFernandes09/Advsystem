import { createFileRoute } from "@tanstack/react-router";
import { useSmClientes } from "@/hooks/use-sm-clientes";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { DollarSign } from "lucide-react";

export const Route = createFileRoute("/_authenticated/sm-faturados")({
  component: SmFaturadosPage,
});

function SmFaturadosPage() {
  const { clientes, loading } = useSmClientes();
  const faturados = useMemo(() => clientes.filter((c) => c.valor_faturamento > 0), [clientes]);
  const totalFaturado = useMemo(
    () => faturados.reduce((s, c) => s + c.valor_faturamento, 0),
    [faturados],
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
        <h1 className="font-heading text-2xl font-normal tracking-tight">Faturados</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {faturados.length} casos · Total:{" "}
          {totalFaturado.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
        </p>
      </div>
      <div className="space-y-2">
        {faturados.map((c) => (
          <Card key={c.id} className="border-border/60">
            <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
              <div className="flex-1">
                <h3 className="text-sm font-medium">{c.nome}</h3>
                <div className="flex flex-wrap gap-3 mt-1 text-[11px] text-muted-foreground">
                  {c.tese && <span>{c.tese}</span>}
                  {c.responsavel && <span>{c.responsavel}</span>}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-semibold text-primary flex items-center gap-1">
                  <DollarSign className="h-3.5 w-3.5" />
                  {c.valor_faturamento.toLocaleString("pt-BR", {
                    style: "currency",
                    currency: "BRL",
                  })}
                </span>
                <Badge variant="outline" className="text-[10px] capitalize">
                  {c.status_financeiro}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
        {faturados.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-16">
            Nenhum faturamento registrado
          </p>
        )}
      </div>
    </div>
  );
}
