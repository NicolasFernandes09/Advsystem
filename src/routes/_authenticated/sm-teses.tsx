import { createFileRoute } from "@tanstack/react-router";
import { useSmClientes } from "@/hooks/use-sm-clientes";
import { useMemo } from "react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";

export const Route = createFileRoute("/_authenticated/sm-teses")({
  component: SmTesesPage,
});

function SmTesesPage() {
  const { clientes, loading } = useSmClientes();

  const teses = useMemo(() => {
    const map: Record<
      string,
      { total: number; concedidos: number; indeferidos: number; faturamento: number }
    > = {};
    clientes.forEach((c) => {
      const t = c.tese || "Sem tese";
      if (!map[t]) map[t] = { total: 0, concedidos: 0, indeferidos: 0, faturamento: 0 };
      map[t].total++;
      if (
        ["concedido", "implantacao", "pagamento", "honorarios", "arquivado"].includes(
          c.pipeline_stage,
        )
      )
        map[t].concedidos++;
      if (c.pipeline_stage === "indeferido") map[t].indeferidos++;
      map[t].faturamento += c.valor_faturamento || 0;
    });
    return Object.entries(map).sort((a, b) => b[1].total - a[1].total);
  }, [clientes]);

  if (loading)
    return (
      <div className="flex items-center justify-center flex-1 p-10">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-normal tracking-tight">Gestão de Teses</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Análise de performance por tese jurídica
        </p>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {teses.map(([tese, data]) => {
          const taxaC = data.total > 0 ? ((data.concedidos / data.total) * 100).toFixed(0) : "0";
          return (
            <Card key={tese} className="border-border/60">
              <CardContent className="p-5">
                <h3 className="text-sm font-medium mb-3">{tese}</h3>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div className="p-2 rounded bg-muted/20">
                    <span className="text-muted-foreground">Total</span>
                    <p className="font-semibold text-lg">{data.total}</p>
                  </div>
                  <div className="p-2 rounded bg-emerald-50">
                    <span className="text-muted-foreground">Concessão</span>
                    <p className="font-semibold text-lg text-emerald-600">{taxaC}%</p>
                  </div>
                  <div className="p-2 rounded bg-muted/20">
                    <span className="text-muted-foreground">Concedidos</span>
                    <p className="font-semibold">{data.concedidos}</p>
                  </div>
                  <div className="p-2 rounded bg-red-50">
                    <span className="text-muted-foreground">Indeferidos</span>
                    <p className="font-semibold text-red-500">{data.indeferidos}</p>
                  </div>
                </div>
                <div className="mt-3 pt-3 border-t border-border/40 text-xs text-muted-foreground">
                  Faturamento:{" "}
                  <span className="font-medium text-foreground">
                    {data.faturamento.toLocaleString("pt-BR", {
                      style: "currency",
                      currency: "BRL",
                    })}
                  </span>
                </div>
              </CardContent>
            </Card>
          );
        })}
        {teses.length === 0 && (
          <p className="text-center text-sm text-muted-foreground py-16 col-span-full">
            Nenhuma tese registrada
          </p>
        )}
      </div>
    </div>
  );
}
