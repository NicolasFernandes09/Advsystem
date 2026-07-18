import { useMemo } from "react";
import { Users, FileSignature, XCircle, Clock, TrendingUp, Target } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { Cliente } from "@/lib/types";

interface CrmDashboardProps {
  clientes: Cliente[];
}

export function CrmDashboard({ clientes }: CrmDashboardProps) {
  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const leadsHoje = clientes.filter((c) => new Date(c.data_entrada) >= today).length;
    const fechados = clientes.filter((c) => c.pipeline_stage === "contrato_assinado").length;
    const perdidos = clientes.filter((c) => c.pipeline_stage === "nao_fechou").length;
    const naoQualificados = clientes.filter((c) => c.pipeline_stage === "nao_qualificado").length;
    const total = clientes.length;
    const taxaConversao = total > 0 ? ((fechados / total) * 100).toFixed(1) : "0.0";

    const clientesFechados = clientes.filter((c) => c.pipeline_stage === "contrato_assinado");
    let tempoMedio = 0;
    if (clientesFechados.length > 0) {
      const totalDias = clientesFechados.reduce((sum, c) => {
        const entrada = new Date(c.data_entrada).getTime();
        const upd = new Date(c.updated_at).getTime();
        return sum + (upd - entrada) / (1000 * 60 * 60 * 24);
      }, 0);
      tempoMedio = Math.round(totalDias / clientesFechados.length);
    }

    const origens: Record<string, number> = {};
    clientes.forEach((c) => {
      if (c.origem) origens[c.origem] = (origens[c.origem] || 0) + 1;
    });
    const topOrigens = Object.entries(origens)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    const campanhas: Record<string, { total: number; fechados: number }> = {};
    clientes.forEach((c) => {
      if (c.campanha) {
        if (!campanhas[c.campanha]) campanhas[c.campanha] = { total: 0, fechados: 0 };
        campanhas[c.campanha].total++;
        if (c.pipeline_stage === "contrato_assinado") campanhas[c.campanha].fechados++;
      }
    });
    const topCampanhas = Object.entries(campanhas)
      .sort((a, b) => b[1].fechados - a[1].fechados)
      .slice(0, 5);

    const responsaveis: Record<string, { total: number; fechados: number }> = {};
    clientes.forEach((c) => {
      if (c.responsavel) {
        if (!responsaveis[c.responsavel]) responsaveis[c.responsavel] = { total: 0, fechados: 0 };
        responsaveis[c.responsavel].total++;
        if (c.pipeline_stage === "contrato_assinado") responsaveis[c.responsavel].fechados++;
      }
    });
    const ranking = Object.entries(responsaveis)
      .sort((a, b) => b[1].fechados - a[1].fechados)
      .slice(0, 5);

    const funil = [
      {
        label: "Lead Novo",
        count: clientes.filter((c) => c.pipeline_stage === "lead_novo").length,
      },
      {
        label: "Em Atendimento",
        count: clientes.filter((c) => c.pipeline_stage === "em_atendimento").length,
      },
      {
        label: "Qualificado",
        count: clientes.filter((c) => c.pipeline_stage === "qualificado").length,
      },
      {
        label: "Aguardando Docs",
        count: clientes.filter((c) => c.pipeline_stage === "aguardando_documentos").length,
      },
      {
        label: "Análise Jurídica",
        count: clientes.filter((c) => c.pipeline_stage === "analise_juridica").length,
      },
      {
        label: "Contrato Enviado",
        count: clientes.filter((c) => c.pipeline_stage === "contrato_enviado").length,
      },
      {
        label: "Contrato Assinado",
        count: clientes.filter((c) => c.pipeline_stage === "contrato_assinado").length,
      },
    ];

    return {
      leadsHoje,
      fechados,
      perdidos,
      naoQualificados,
      total,
      taxaConversao,
      tempoMedio,
      topOrigens,
      topCampanhas,
      ranking,
      funil,
    };
  }, [clientes]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground">
          Dashboard Comercial
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Indicadores e métricas do CRM</p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        <KpiCard icon={Users} label="Leads Hoje" value={stats.leadsHoje} />
        <KpiCard icon={TrendingUp} label="Taxa Conversão" value={`${stats.taxaConversao}%`} />
        <KpiCard icon={FileSignature} label="Contratos Fechados" value={stats.fechados} />
        <KpiCard icon={XCircle} label="Perdidos" value={stats.perdidos} />
        <KpiCard icon={Clock} label="Tempo Médio" value={`${stats.tempoMedio}d`} />
        <KpiCard icon={Target} label="Não Qualificados" value={stats.naoQualificados} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Funil de Conversão</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.funil.map((stage) => {
                const maxCount = Math.max(...stats.funil.map((s) => s.count), 1);
                const width = (stage.count / maxCount) * 100;
                return (
                  <div key={stage.label} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-28 truncate">
                      {stage.label}
                    </span>
                    <div className="flex-1 h-6 bg-muted/40 rounded-md overflow-hidden">
                      <div
                        className="h-full bg-primary/20 rounded-md flex items-center px-2 transition-all duration-500"
                        style={{ width: `${Math.max(width, 5)}%` }}
                      >
                        <span className="text-[11px] font-medium text-foreground">
                          {stage.count}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Ranking Comercial</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.ranking.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Sem dados</p>
            ) : (
              <div className="space-y-3">
                {stats.ranking.map(([nome, data], i) => (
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
                      <span className="text-sm font-medium">{nome}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-sm font-semibold">{data.fechados}</span>
                      <span className="text-xs text-muted-foreground ml-1">/{data.total}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Origem dos Leads</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.topOrigens.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Sem dados</p>
            ) : (
              <div className="space-y-2">
                {stats.topOrigens.map(([origem, count]) => (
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

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Campanhas — Conversão</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.topCampanhas.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Sem dados</p>
            ) : (
              <div className="space-y-2">
                {stats.topCampanhas.map(([campanha, data]) => {
                  const taxa =
                    data.total > 0 ? ((data.fechados / data.total) * 100).toFixed(0) : "0";
                  return (
                    <div
                      key={campanha}
                      className="flex items-center justify-between p-2 rounded-lg bg-muted/20"
                    >
                      <span className="text-sm truncate mr-2">{campanha}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {data.fechados}/{data.total}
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
      </div>
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
}) {
  return (
    <Card className="border-border/60">
      <CardContent className="p-4">
        <div className="flex items-center gap-2 mb-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
            <Icon className="h-4 w-4 text-primary" />
          </div>
        </div>
        <div className="text-xl font-semibold text-foreground">{value}</div>
        <div className="text-[11px] text-muted-foreground mt-0.5">{label}</div>
      </CardContent>
    </Card>
  );
}
