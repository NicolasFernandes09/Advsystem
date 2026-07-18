import { useMemo } from "react";
import { AlertTriangle, FileText, UserX, Clock, DollarSign, Receipt } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { SmCliente } from "@/lib/sm-types";

interface SmAlertasProps {
  clientes: SmCliente[];
}

export function SmAlertas({ clientes }: SmAlertasProps) {
  const alertas = useMemo(() => {
    const now = Date.now();
    const tresDias = 3 * 86400000;

    const exigenciaVencendo = clientes.filter(
      (c) =>
        c.pipeline_stage === "exigencia" &&
        c.prazo_exigencia &&
        new Date(c.prazo_exigencia).getTime() <= now + tresDias,
    );

    const docsPendentes = clientes.filter((c) =>
      ["contrato_assinado", "analise_juridica", "requerimento_desenvolvimento"].includes(
        c.pipeline_stage,
      ),
    );

    const semRetorno = clientes.filter((c) => {
      const lastUpdate = new Date(c.updated_at).getTime();
      return (
        ["em_analise_inss", "aguardando_sentenca"].includes(c.pipeline_stage) &&
        now - lastUpdate > 30 * 86400000
      );
    });

    const protocoloParado = clientes.filter((c) => {
      const lastUpdate = new Date(c.updated_at).getTime();
      return c.pipeline_stage === "protocolo_realizado" && now - lastUpdate > 15 * 86400000;
    });

    const pagamentoLiberado = clientes.filter((c) => c.pipeline_stage === "pagamento");

    const honorariosPendentes = clientes.filter(
      (c) => c.pipeline_stage === "honorarios" && c.status_financeiro !== "pago",
    );

    return [
      {
        icon: AlertTriangle,
        label: "Exigência Vencendo",
        items: exigenciaVencendo,
        color: "text-red-500 bg-red-50",
        urgent: true,
      },
      {
        icon: FileText,
        label: "Documentos Pendentes",
        items: docsPendentes,
        color: "text-orange-500 bg-orange-50",
        urgent: false,
      },
      {
        icon: UserX,
        label: "Sem Retorno (+30d)",
        items: semRetorno,
        color: "text-amber-500 bg-amber-50",
        urgent: false,
      },
      {
        icon: Clock,
        label: "Protocolo Parado (+15d)",
        items: protocoloParado,
        color: "text-yellow-600 bg-yellow-50",
        urgent: false,
      },
      {
        icon: DollarSign,
        label: "Pagamento Liberado",
        items: pagamentoLiberado,
        color: "text-emerald-500 bg-emerald-50",
        urgent: false,
      },
      {
        icon: Receipt,
        label: "Honorários Pendentes",
        items: honorariosPendentes,
        color: "text-primary bg-primary/5",
        urgent: false,
      },
    ];
  }, [clientes]);

  const totalAlertas = alertas.reduce((s, a) => s + a.items.length, 0);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-normal tracking-tight">Alertas Operacionais</h1>
        <p className="text-sm text-muted-foreground mt-1">{totalAlertas} alertas ativos</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {alertas.map((alerta) => (
          <Card
            key={alerta.label}
            className={cn(
              "border-border/60",
              alerta.urgent && alerta.items.length > 0 && "border-red-200",
            )}
          >
            <CardHeader className="pb-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div
                    className={cn(
                      "w-8 h-8 rounded-lg flex items-center justify-center",
                      alerta.color,
                    )}
                  >
                    <alerta.icon className="h-4 w-4" />
                  </div>
                  <CardTitle className="text-sm">{alerta.label}</CardTitle>
                </div>
                <Badge
                  variant={alerta.items.length > 0 ? "default" : "outline"}
                  className={cn(
                    "text-[11px]",
                    alerta.items.length === 0 && "text-muted-foreground",
                  )}
                >
                  {alerta.items.length}
                </Badge>
              </div>
            </CardHeader>
            <CardContent>
              {alerta.items.length === 0 ? (
                <p className="text-xs text-muted-foreground text-center py-3">Nenhum alerta</p>
              ) : (
                <div className="space-y-1.5 max-h-48 overflow-y-auto">
                  {alerta.items.slice(0, 10).map((c) => (
                    <div
                      key={c.id}
                      className="flex items-center justify-between p-2 rounded-lg bg-muted/20 text-xs"
                    >
                      <span className="font-medium truncate mr-2">{c.nome}</span>
                      <span className="text-muted-foreground flex-shrink-0">
                        {c.responsavel || "—"}
                      </span>
                    </div>
                  ))}
                  {alerta.items.length > 10 && (
                    <p className="text-[10px] text-muted-foreground text-center pt-1">
                      +{alerta.items.length - 10} mais
                    </p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
