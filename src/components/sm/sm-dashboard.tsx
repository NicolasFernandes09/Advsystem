import { useMemo } from "react";
import {
  Baby,
  FileSignature,
  XCircle,
  Clock,
  TrendingUp,
  Target,
  DollarSign,
  BarChart3,
  Users,
  AlertTriangle,
  Scale,
  Receipt,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { SmCliente } from "@/lib/sm-types";

interface SmDashboardProps {
  clientes: SmCliente[];
}

export function SmDashboard({ clientes }: SmDashboardProps) {
  const stats = useMemo(() => {
    const fechados = clientes.filter((c) =>
      [
        "contrato_assinado",
        "analise_juridica",
        "requerimento_desenvolvimento",
        "protocolo_realizado",
        "em_analise_inss",
        "exigencia",
        "recurso_administrativo",
        "concedido",
        "indeferido",
        "judicial_inicial",
        "aguardando_sentenca",
        "judicial_recurso",
        "cumprimento",
        "implantacao",
        "pagamento",
        "honorarios",
        "arquivado",
      ].includes(c.pipeline_stage),
    ).length;
    const protocolados = clientes.filter((c) => c.numero_protocolo).length;
    const emAnalise = clientes.filter((c) => c.pipeline_stage === "em_analise_inss").length;
    const exigencias = clientes.filter((c) => c.pipeline_stage === "exigencia").length;
    const indeferidos = clientes.filter((c) => c.pipeline_stage === "indeferido").length;
    const recursos = clientes.filter((c) =>
      ["recurso_administrativo", "judicial_recurso"].includes(c.pipeline_stage),
    ).length;
    const judiciais = clientes.filter((c) =>
      ["judicial_inicial", "aguardando_sentenca", "judicial_recurso", "cumprimento"].includes(
        c.pipeline_stage,
      ),
    ).length;
    const faturados = clientes.filter((c) => c.valor_faturamento > 0).length;
    const valorFaturado = clientes.reduce((s, c) => s + (c.valor_faturamento || 0), 0);
    const concedidos = clientes.filter((c) =>
      ["concedido", "implantacao", "pagamento", "honorarios", "arquivado"].includes(
        c.pipeline_stage,
      ),
    ).length;
    const totalComResultado = concedidos + indeferidos;
    const taxaConcessao =
      totalComResultado > 0 ? ((concedidos / totalComResultado) * 100).toFixed(1) : "0.0";
    const taxaIndeferimento =
      totalComResultado > 0 ? ((indeferidos / totalComResultado) * 100).toFixed(1) : "0.0";

    // Tempo médio até protocolo
    const comProtocolo = clientes.filter((c) => c.data_protocolo_ts && c.data_entrada);
    let tempoProtocolo = 0;
    if (comProtocolo.length > 0) {
      const total = comProtocolo.reduce(
        (s, c) =>
          s +
          (new Date(c.data_protocolo_ts!).getTime() - new Date(c.data_entrada).getTime()) /
            86400000,
        0,
      );
      tempoProtocolo = Math.round(total / comProtocolo.length);
    }

    // Tempo médio até faturamento
    const comFaturamento = clientes.filter((c) => c.data_faturamento && c.data_entrada);
    let tempoFaturamento = 0;
    if (comFaturamento.length > 0) {
      const total = comFaturamento.reduce(
        (s, c) =>
          s +
          (new Date(c.data_faturamento!).getTime() - new Date(c.data_entrada).getTime()) / 86400000,
        0,
      );
      tempoFaturamento = Math.round(total / comFaturamento.length);
    }

    // Por tese
    const teses: Record<string, { total: number; concedidos: number; faturamento: number }> = {};
    clientes.forEach((c) => {
      const t = c.tese || "Sem tese";
      if (!teses[t]) teses[t] = { total: 0, concedidos: 0, faturamento: 0 };
      teses[t].total++;
      if (
        ["concedido", "implantacao", "pagamento", "honorarios", "arquivado"].includes(
          c.pipeline_stage,
        )
      )
        teses[t].concedidos++;
      teses[t].faturamento += c.valor_faturamento || 0;
    });

    // Origens
    const origens: Record<string, number> = {};
    clientes.forEach((c) => {
      if (c.origem) origens[c.origem] = (origens[c.origem] || 0) + 1;
    });

    // Por vendedora
    const vendedoras: Record<string, { total: number; fechados: number; faturamento: number }> = {};
    clientes.forEach((c) => {
      const v = c.vendedora || c.responsavel || "Sem atribuição";
      if (!vendedoras[v]) vendedoras[v] = { total: 0, fechados: 0, faturamento: 0 };
      vendedoras[v].total++;
      if (
        ![
          "lead_novo",
          "qualificacao",
          "viabilidade",
          "aguardando_documentos",
          "contrato_enviado",
        ].includes(c.pipeline_stage)
      )
        vendedoras[v].fechados++;
      vendedoras[v].faturamento += c.valor_faturamento || 0;
    });

    // Funil
    const funilStages = [
      { label: "Lead Novo", key: "lead_novo" },
      { label: "Qualificação", key: "qualificacao" },
      { label: "Contrato Assinado", key: "contrato_assinado" },
      { label: "Protocolo", key: "protocolo_realizado" },
      { label: "Em Análise", key: "em_analise_inss" },
      { label: "Concedido", key: "concedido" },
      { label: "Faturado", key: "pagamento" },
    ];
    const funil = funilStages.map((s) => ({
      ...s,
      count: clientes.filter((c) => c.pipeline_stage === s.key).length,
    }));

    // Por mês (últimos 6)
    const meses: Record<
      string,
      {
        fechados: number;
        protocolados: number;
        emAnalise: number;
        pendenteDocs: number;
        faturados: number;
        indeferidos: number;
      }
    > = {};
    for (let i = 5; i >= 0; i--) {
      const d = new Date();
      d.setMonth(d.getMonth() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
      meses[key] = {
        fechados: 0,
        protocolados: 0,
        emAnalise: 0,
        pendenteDocs: 0,
        faturados: 0,
        indeferidos: 0,
      };
    }
    clientes.forEach((c) => {
      const m = c.data_entrada.substring(0, 7);
      if (meses[m]) {
        if (
          ![
            "lead_novo",
            "qualificacao",
            "viabilidade",
            "aguardando_documentos",
            "contrato_enviado",
          ].includes(c.pipeline_stage)
        )
          meses[m].fechados++;
        if (c.numero_protocolo) meses[m].protocolados++;
        if (["em_analise_inss", "analise_juridica"].includes(c.pipeline_stage))
          meses[m].emAnalise++;
        if (c.pipeline_stage === "aguardando_documentos") meses[m].pendenteDocs++;
        if (c.valor_faturamento > 0) meses[m].faturados++;
        if (c.pipeline_stage === "indeferido") meses[m].indeferidos++;
      }
    });

    return {
      fechados,
      protocolados,
      emAnalise,
      exigencias,
      indeferidos,
      recursos,
      judiciais,
      faturados,
      valorFaturado,
      taxaConcessao,
      taxaIndeferimento,
      tempoProtocolo,
      tempoFaturamento,
      teses: Object.entries(teses)
        .sort((a, b) => b[1].total - a[1].total)
        .slice(0, 6),
      origens: Object.entries(origens)
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6),
      vendedoras: Object.entries(vendedoras)
        .sort((a, b) => b[1].faturamento - a[1].faturamento)
        .slice(0, 6),
      funil,
      meses: Object.entries(meses),
    };
  }, [clientes]);

  const fmt = (v: number) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-normal tracking-tight">
          Dashboard Salário-Maternidade
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Painel executivo de gestão previdenciária
        </p>
      </div>

      {/* KPIs Row 1 */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <KpiCard icon={FileSignature} label="Fechados" value={stats.fechados} />
        <KpiCard icon={Baby} label="Protocolados" value={stats.protocolados} />
        <KpiCard icon={Clock} label="Em Análise" value={stats.emAnalise} />
        <KpiCard icon={AlertTriangle} label="Exigências" value={stats.exigencias} accent />
        <KpiCard icon={XCircle} label="Indeferidos" value={stats.indeferidos} />
      </div>

      {/* KPIs Row 2 */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <KpiCard icon={Scale} label="Recursos" value={stats.recursos} />
        <KpiCard icon={Scale} label="Judiciais" value={stats.judiciais} />
        <KpiCard icon={Receipt} label="Faturados" value={stats.faturados} />
        <KpiCard icon={DollarSign} label="Valor Faturado" value={fmt(stats.valorFaturado)} small />
        <KpiCard icon={TrendingUp} label="Taxa Concessão" value={`${stats.taxaConcessao}%`} />
      </div>

      {/* KPIs Row 3 */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <KpiCard icon={XCircle} label="Taxa Indefer." value={`${stats.taxaIndeferimento}%`} />
        <KpiCard icon={Clock} label="Tempo Protocolo" value={`${stats.tempoProtocolo}d`} />
        <KpiCard icon={Clock} label="Tempo Faturamento" value={`${stats.tempoFaturamento}d`} />
        <KpiCard icon={Users} label="Total Clientes" value={clientes.length} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Funil */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Funil Operacional</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.funil.map((s) => {
                const max = Math.max(...stats.funil.map((x) => x.count), 1);
                return (
                  <div key={s.key} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-28 truncate">{s.label}</span>
                    <div className="flex-1 h-6 bg-muted/40 rounded-md overflow-hidden">
                      <div
                        className="h-full bg-primary/20 rounded-md flex items-center px-2 transition-all"
                        style={{ width: `${Math.max((s.count / max) * 100, 5)}%` }}
                      >
                        <span className="text-[11px] font-medium">{s.count}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Por tese */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Concessão por Tese</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.teses.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Sem dados</p>
            ) : (
              <div className="space-y-3">
                {stats.teses.map(([tese, data]) => {
                  const taxa =
                    data.total > 0 ? ((data.concedidos / data.total) * 100).toFixed(0) : "0";
                  return (
                    <div
                      key={tese}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-muted/20"
                    >
                      <span className="text-sm truncate mr-2">{tese}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {data.concedidos}/{data.total}
                        </span>
                        <Badge variant="outline" className="text-[11px]">
                          {taxa}%
                        </Badge>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Performance por vendedora */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Performance por Consultora</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.vendedoras.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Sem dados</p>
            ) : (
              <div className="space-y-3">
                {stats.vendedoras.map(([nome, data], i) => (
                  <div
                    key={nome}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-muted/20"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold",
                          i === 0 ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground",
                        )}
                      >
                        {i + 1}
                      </span>
                      <div>
                        <span className="text-sm font-medium">{nome}</span>
                        <p className="text-[10px] text-muted-foreground">
                          {data.fechados} fechados · {fmt(data.faturamento)}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Origens */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Origem dos Leads</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.origens.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Sem dados</p>
            ) : (
              <div className="space-y-2">
                {stats.origens.map(([origem, count]) => (
                  <div
                    key={origem}
                    className="flex items-center justify-between p-2 rounded-lg bg-muted/20"
                  >
                    <span className="text-sm">{origem}</span>
                    <Badge variant="outline" className="text-[11px]">
                      {count}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Mensal */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-base">Evolução Mensal</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-border/60">
                    <th className="text-left py-2 text-xs text-muted-foreground font-medium">
                      Mês
                    </th>
                    <th className="text-center py-2 text-xs text-muted-foreground font-medium">
                      Fechados
                    </th>
                    <th className="text-center py-2 text-xs text-muted-foreground font-medium">
                      Protocolados
                    </th>
                    <th className="text-center py-2 text-xs text-muted-foreground font-medium">
                      Em Análise
                    </th>
                    <th className="text-center py-2 text-xs text-muted-foreground font-medium">
                      Pend. Docs
                    </th>
                    <th className="text-center py-2 text-xs text-muted-foreground font-medium">
                      Faturados
                    </th>
                    <th className="text-center py-2 text-xs text-muted-foreground font-medium">
                      Indeferidos
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {stats.meses.map(([mes, data]) => (
                    <tr key={mes} className="border-b border-border/30">
                      <td className="py-2 text-xs">{mes}</td>
                      <td className="py-2 text-center text-xs font-medium">{data.fechados}</td>
                      <td className="py-2 text-center text-xs font-medium">{data.protocolados}</td>
                      <td className="py-2 text-center text-xs font-medium">{data.emAnalise}</td>
                      <td className="py-2 text-center text-xs font-medium">{data.pendenteDocs}</td>
                      <td className="py-2 text-center text-xs font-medium">{data.faturados}</td>
                      <td className="py-2 text-center text-xs font-medium">{data.indeferidos}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  accent,
  small,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  accent?: boolean;
  small?: boolean;
}) {
  return (
    <Card className={cn("border-border/60", accent && "border-red-200 bg-red-50/30")}>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <div
            className={cn(
              "w-8 h-8 rounded-lg flex items-center justify-center",
              accent ? "bg-red-100" : "bg-primary/10",
            )}
          >
            <Icon className={cn("h-4 w-4", accent ? "text-red-500" : "text-primary")} />
          </div>
        </div>
        <div className={cn("font-semibold text-foreground", small ? "text-base" : "text-xl")}>
          {value}
        </div>
        <div className="text-[11px] text-muted-foreground mt-0.5">{label}</div>
      </CardContent>
    </Card>
  );
}
