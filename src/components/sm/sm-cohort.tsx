import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { SmCliente } from "@/lib/sm-types";

interface SmCohortProps {
  clientes: SmCliente[];
}

export function SmCohort({ clientes }: SmCohortProps) {
  const stats = useMemo(() => {
    const fmt = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    const concedidos = clientes.filter((c) =>
      ["concedido", "implantacao", "pagamento", "honorarios", "arquivado"].includes(
        c.pipeline_stage,
      ),
    );
    const indeferidos = clientes.filter((c) => c.pipeline_stage === "indeferido");

    // Por tese - concessão e indeferimento
    const teses: Record<
      string,
      { total: number; concedidos: number; indeferidos: number; faturamento: number }
    > = {};
    clientes.forEach((c) => {
      const t = c.tese || "Sem tese";
      if (!teses[t]) teses[t] = { total: 0, concedidos: 0, indeferidos: 0, faturamento: 0 };
      teses[t].total++;
      if (concedidos.some((x) => x.id === c.id)) teses[t].concedidos++;
      if (c.pipeline_stage === "indeferido") teses[t].indeferidos++;
      teses[t].faturamento += c.valor_faturamento || 0;
    });

    // Por campanha
    const campanhas: Record<string, { total: number; fechados: number; faturamento: number }> = {};
    clientes.forEach((c) => {
      const k = c.campanha || "Sem campanha";
      if (!campanhas[k]) campanhas[k] = { total: 0, fechados: 0, faturamento: 0 };
      campanhas[k].total++;
      if (
        ![
          "lead_novo",
          "qualificacao",
          "viabilidade",
          "aguardando_documentos",
          "contrato_enviado",
        ].includes(c.pipeline_stage)
      )
        campanhas[k].fechados++;
      campanhas[k].faturamento += c.valor_faturamento || 0;
    });

    // Por origem
    const origens: Record<string, { total: number; faturamento: number }> = {};
    clientes.forEach((c) => {
      const k = c.origem || "Sem origem";
      if (!origens[k]) origens[k] = { total: 0, faturamento: 0 };
      origens[k].total++;
      origens[k].faturamento += c.valor_faturamento || 0;
    });

    // Por vendedora
    const vendedoras: Record<string, { total: number; fechados: number; faturamento: number }> = {};
    clientes.forEach((c) => {
      const k = c.vendedora || c.responsavel || "Sem atribuição";
      if (!vendedoras[k]) vendedoras[k] = { total: 0, fechados: 0, faturamento: 0 };
      vendedoras[k].total++;
      if (
        ![
          "lead_novo",
          "qualificacao",
          "viabilidade",
          "aguardando_documentos",
          "contrato_enviado",
        ].includes(c.pipeline_stage)
      )
        vendedoras[k].fechados++;
      vendedoras[k].faturamento += c.valor_faturamento || 0;
    });

    // Tempo médio de concessão
    const comConcessao = clientes.filter((c) => c.data_concessao && c.data_entrada);
    let tempoConcessao = 0;
    if (comConcessao.length > 0) {
      tempoConcessao = Math.round(
        comConcessao.reduce(
          (s, c) =>
            s +
            (new Date(c.data_concessao!).getTime() - new Date(c.data_entrada).getTime()) / 86400000,
          0,
        ) / comConcessao.length,
      );
    }

    // Cohort mensal
    const cohort: Record<
      string,
      {
        entrada: number;
        fechados: number;
        protocolados: number;
        concedidos: number;
        faturamento: number;
      }
    > = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      cohort[key] = { entrada: 0, fechados: 0, protocolados: 0, concedidos: 0, faturamento: 0 };
    }
    clientes.forEach((c) => {
      const m = c.data_entrada.substring(0, 7);
      if (cohort[m]) {
        cohort[m].entrada++;
        if (
          ![
            "lead_novo",
            "qualificacao",
            "viabilidade",
            "aguardando_documentos",
            "contrato_enviado",
          ].includes(c.pipeline_stage)
        )
          cohort[m].fechados++;
        if (c.numero_protocolo) cohort[m].protocolados++;
        if (concedidos.some((x) => x.id === c.id)) cohort[m].concedidos++;
        cohort[m].faturamento += c.valor_faturamento || 0;
      }
    });

    return {
      fmt,
      teses: Object.entries(teses).sort((a, b) => b[1].total - a[1].total),
      campanhas: Object.entries(campanhas).sort((a, b) => b[1].faturamento - a[1].faturamento),
      origens: Object.entries(origens).sort((a, b) => b[1].faturamento - a[1].faturamento),
      vendedoras: Object.entries(vendedoras).sort((a, b) => b[1].faturamento - a[1].faturamento),
      tempoConcessao,
      cohort: Object.entries(cohort),
    };
  }, [clientes]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-normal tracking-tight">Cohort & Métricas SM</h1>
        <p className="text-sm text-muted-foreground mt-1">
          Inteligência operacional e análise de rentabilidade
        </p>
      </div>

      {/* Cohort mensal */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Cohort Mensal</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border/60">
                  <th className="text-left py-2 text-xs text-muted-foreground font-medium">Mês</th>
                  <th className="text-center py-2 text-xs text-muted-foreground font-medium">
                    Entrada
                  </th>
                  <th className="text-center py-2 text-xs text-muted-foreground font-medium">
                    Fechados
                  </th>
                  <th className="text-center py-2 text-xs text-muted-foreground font-medium">
                    Protocolados
                  </th>
                  <th className="text-center py-2 text-xs text-muted-foreground font-medium">
                    Concedidos
                  </th>
                  <th className="text-right py-2 text-xs text-muted-foreground font-medium">
                    Faturamento
                  </th>
                </tr>
              </thead>
              <tbody>
                {stats.cohort.map(([mes, data]) => (
                  <tr key={mes} className="border-b border-border/30">
                    <td className="py-2 text-xs font-medium">{mes}</td>
                    <td className="py-2 text-center text-xs">{data.entrada}</td>
                    <td className="py-2 text-center text-xs">{data.fechados}</td>
                    <td className="py-2 text-center text-xs">{data.protocolados}</td>
                    <td className="py-2 text-center text-xs">{data.concedidos}</td>
                    <td className="py-2 text-right text-xs">{stats.fmt(data.faturamento)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Teses */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Análise por Tese</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {stats.teses.map(([tese, data]) => {
                const taxaC =
                  data.total > 0 ? ((data.concedidos / data.total) * 100).toFixed(0) : "0";
                const taxaI =
                  data.total > 0 ? ((data.indeferidos / data.total) * 100).toFixed(0) : "0";
                return (
                  <div key={tese} className="p-3 rounded-lg bg-muted/20 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{tese}</span>
                      <span className="text-xs text-muted-foreground">{data.total} casos</span>
                    </div>
                    <div className="flex items-center gap-3 text-[11px]">
                      <span className="text-emerald-600">✓ {taxaC}% concessão</span>
                      <span className="text-red-500">✗ {taxaI}% indefer.</span>
                      <span className="text-muted-foreground ml-auto">
                        {stats.fmt(data.faturamento)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Campanhas */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Conversão por Campanha</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.campanhas.map(([campanha, data]) => {
                const taxa = data.total > 0 ? ((data.fechados / data.total) * 100).toFixed(0) : "0";
                return (
                  <div
                    key={campanha}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-muted/20"
                  >
                    <span className="text-sm truncate mr-2">{campanha}</span>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline" className="text-[11px]">
                        {taxa}%
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {stats.fmt(data.faturamento)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Origens */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Faturamento por Origem</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.origens.map(([origem, data]) => (
                <div
                  key={origem}
                  className="flex items-center justify-between p-2 rounded-lg bg-muted/20"
                >
                  <span className="text-sm">{origem}</span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-muted-foreground">{data.total} leads</span>
                    <Badge variant="outline" className="text-[11px]">
                      {stats.fmt(data.faturamento)}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Vendedoras */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Faturamento por Vendedora</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.vendedoras.map(([nome, data]) => {
                const taxa = data.total > 0 ? ((data.fechados / data.total) * 100).toFixed(0) : "0";
                return (
                  <div
                    key={nome}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-muted/20"
                  >
                    <span className="text-sm font-medium">{nome}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">{taxa}% conv.</span>
                      <Badge variant="outline" className="text-[11px]">
                        {stats.fmt(data.faturamento)}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
