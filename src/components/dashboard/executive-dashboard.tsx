import { useMemo } from "react";
import {
  Users,
  FileSignature,
  FileCheck,
  Clock,
  TrendingUp,
  Target,
  AlertTriangle,
  DollarSign,
  Award,
  BarChart3,
  Activity,
  Zap,
  Bell,
  Trophy,
  Flame,
  FileClock,
  PhoneCall,
  Gavel,
  Scale,
  Archive,
  ShieldCheck,
  Gauge,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  CartesianGrid,
} from "recharts";
import type { Cliente, CasoSalarioMaternidade, Faturamento } from "@/lib/types";
import type { EtapaTempoMedio, ProdutividadeColaborador } from "@/hooks/use-dashboard-extras";

interface ExecutiveDashboardProps {
  clientes: Cliente[];
  casosSm: CasoSalarioMaternidade[];
  faturamentos: Faturamento[];
  documentosPendentes?: number;
  followupsPendentes?: number;
  temposPorEtapa?: EtapaTempoMedio[];
  produtividade?: ProdutividadeColaborador[];
}

const JUDICIAL_STAGE_IDS = new Set([
  "judicial_inicial",
  "aguardando_sentenca",
  "judicial_recurso",
  "cumprimento",
]);
const CONCLUIDO_STAGE_IDS = new Set(["concedido", "indeferido", "arquivado"]);

const GOLD = "#B88A3B";
const GOLD_SOFT = "#C9A063";
const MUTED = "#9A8E7F";
const CHART_COLORS = [GOLD, "#8B7355", GOLD_SOFT, "#6B5B3E", "#D4B896", MUTED];

export function ExecutiveDashboard({
  clientes,
  casosSm,
  faturamentos,
  documentosPendentes = 0,
  followupsPendentes = 0,
  temposPorEtapa = [],
  produtividade = [],
}: ExecutiveDashboardProps) {
  const stats = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const thisMonth = new Date(today.getFullYear(), today.getMonth(), 1);

    // CRM (clientes)
    const leadsHoje = clientes.filter((c) => new Date(c.data_entrada) >= today).length;
    const contratosFechados = clientes.filter(
      (c) => c.pipeline_stage === "contrato_assinado",
    ).length;
    const totalClientes = clientes.length;
    const taxaConversao =
      totalClientes > 0 ? ((contratosFechados / totalClientes) * 100).toFixed(1) : "0.0";

    // SM (casos_salario_maternidade)
    const protocolados = casosSm.filter(
      (c) => c.pipeline_stage === "protocolo_realizado" || c.pipeline_stage === "em_analise_inss",
    ).length;
    const emAnalise = casosSm.filter((c) => c.pipeline_stage === "em_analise_inss").length;
    const exigencias = casosSm.filter((c) => c.pipeline_stage === "exigencia").length;
    const indeferidos = casosSm.filter(
      (c) => c.pipeline_stage === "indeferido" || c.resultado_administrativo === "indeferido",
    ).length;
    const concedidos = casosSm.filter((c) => c.pipeline_stage === "concedido").length;
    const taxaConcessao =
      casosSm.length > 0 ? ((concedidos / casosSm.length) * 100).toFixed(1) : "0.0";

    // Financeiro (faturamentos)
    const faturadosMes = faturamentos.filter((f) => new Date(f.created_at) >= thisMonth);
    const valorFaturado = faturadosMes.reduce((s, f) => s + (Number(f.valor) || 0), 0);
    const ticketMedio =
      faturamentos.length > 0
        ? faturamentos.reduce((s, f) => s + (Number(f.valor) || 0), 0) / faturamentos.length
        : 0;

    const totalCPL = clientes.reduce((s, c) => s + (Number(c.cpl) || 0), 0);
    const roi = totalCPL > 0 ? ((valorFaturado / totalCPL) * 100).toFixed(0) : "—";

    // Charts
    const fechamentosMes: { mes: string; count: number }[] = [];
    const faturamentoMes: { mes: string; valor: number }[] = [];
    for (let i = 5; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const end = new Date(d.getFullYear(), d.getMonth() + 1, 0);
      const label = d.toLocaleDateString("pt-BR", { month: "short" }).replace(".", "");
      fechamentosMes.push({
        mes: label,
        count: clientes.filter((c) => {
          if (c.pipeline_stage !== "contrato_assinado") return false;
          const u = new Date(c.updated_at);
          return u >= d && u <= end;
        }).length,
      });
      faturamentoMes.push({
        mes: label,
        valor: faturamentos
          .filter((f) => {
            const fd = new Date(f.created_at);
            return fd >= d && fd <= end;
          })
          .reduce((s, f) => s + (Number(f.valor) || 0), 0),
      });
    }

    // Teses
    const teses: Record<string, { total: number; concedidos: number }> = {};
    casosSm.forEach((c) => {
      const t = c.tese || "Não informada";
      if (!teses[t]) teses[t] = { total: 0, concedidos: 0 };
      teses[t].total++;
      if (c.pipeline_stage === "concedido") teses[t].concedidos++;
    });
    const concessaoPorTese = Object.entries(teses)
      .map(([name, d]) => ({
        name: name.length > 20 ? name.slice(0, 20) + "…" : name,
        value: d.concedidos,
        total: d.total,
      }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 6);

    // Consultoras
    const consultoras: Record<string, { fechados: number; total: number }> = {};
    clientes.forEach((c) => {
      const r = c.responsavel || "Sem atribuição";
      if (!consultoras[r]) consultoras[r] = { fechados: 0, total: 0 };
      consultoras[r].total++;
      if (c.pipeline_stage === "contrato_assinado") consultoras[r].fechados++;
    });
    const rankingConsultoras = Object.entries(consultoras)
      .sort((a, b) => b[1].fechados - a[1].fechados)
      .slice(0, 5);

    const funil = [
      {
        label: "Lead Novo",
        count: clientes.filter((c) => c.pipeline_stage === "lead_novo").length,
      },
      {
        label: "Atendimento",
        count: clientes.filter((c) => c.pipeline_stage === "em_atendimento").length,
      },
      {
        label: "Qualificado",
        count: clientes.filter((c) => c.pipeline_stage === "qualificado").length,
      },
      {
        label: "Docs",
        count: clientes.filter((c) => c.pipeline_stage === "aguardando_documentos").length,
      },
      {
        label: "Análise",
        count: clientes.filter((c) => c.pipeline_stage === "analise_juridica").length,
      },
      {
        label: "Contrato",
        count: clientes.filter((c) => c.pipeline_stage === "contrato_enviado").length,
      },
      {
        label: "Fechado",
        count: clientes.filter((c) => c.pipeline_stage === "contrato_assinado").length,
      },
    ];

    // Origens
    const origens: Record<string, { count: number; faturamento: number }> = {};
    clientes.forEach((c) => {
      const o = c.origem || "Orgânico";
      if (!origens[o]) origens[o] = { count: 0, faturamento: 0 };
      origens[o].count++;
    });
    const topOrigens = Object.entries(origens)
      .sort((a, b) => b[1].count - a[1].count)
      .slice(0, 5);

    // Campanhas
    const campanhas: Record<string, { total: number; fechados: number }> = {};
    clientes.forEach((c) => {
      if (!c.campanha) return;
      if (!campanhas[c.campanha]) campanhas[c.campanha] = { total: 0, fechados: 0 };
      campanhas[c.campanha].total++;
      if (c.pipeline_stage === "contrato_assinado") campanhas[c.campanha].fechados++;
    });
    const topCampanhas = Object.entries(campanhas)
      .sort((a, b) => b[1].fechados - a[1].fechados)
      .slice(0, 5);

    // Alertas
    const alertas: { tipo: "warning" | "danger" | "info"; msg: string }[] = [];
    if (exigencias > 0)
      alertas.push({ tipo: "danger", msg: `${exigencias} exigência(s) pendente(s)` });
    const protocolosParados = casosSm.filter((c) => {
      if (c.pipeline_stage !== "em_analise_inss") return false;
      return (Date.now() - new Date(c.updated_at).getTime()) / 86400000 > 30;
    }).length;
    if (protocolosParados > 0)
      alertas.push({
        tipo: "warning",
        msg: `${protocolosParados} protocolo(s) parado(s) há +30 dias`,
      });
    if (indeferidos > 0)
      alertas.push({ tipo: "danger", msg: `${indeferidos} indeferimento(s) requerem atenção` });
    const leadsParados = clientes.filter((c) => {
      if (["contrato_assinado", "nao_fechou", "nao_qualificado"].includes(c.pipeline_stage))
        return false;
      return (Date.now() - new Date(c.updated_at).getTime()) / 86400000 > 7;
    }).length;
    if (leadsParados > 0)
      alertas.push({ tipo: "warning", msg: `${leadsParados} lead(s) sem retorno há +7 dias` });

    // Feed
    const feed: { tipo: string; msg: string; date: Date }[] = [];
    clientes
      .filter((c) => c.pipeline_stage === "contrato_assinado")
      .slice(0, 5)
      .forEach((c) => {
        feed.push({
          tipo: "contrato",
          msg: `Contrato fechado: ${c.nome}`,
          date: new Date(c.updated_at),
        });
      });
    casosSm
      .filter((c) => c.pipeline_stage === "protocolo_realizado")
      .slice(0, 3)
      .forEach((c) => {
        feed.push({
          tipo: "protocolo",
          msg: `Protocolado: ${c.cliente?.nome ?? "—"}`,
          date: new Date(c.updated_at),
        });
      });
    casosSm
      .filter((c) => c.pipeline_stage === "concedido")
      .slice(0, 3)
      .forEach((c) => {
        feed.push({
          tipo: "concessao",
          msg: `Concedido: ${c.cliente?.nome ?? "—"}`,
          date: new Date(c.updated_at),
        });
      });
    feed.sort((a, b) => b.date.getTime() - a.date.getTime());

    // Operacional (Fase 5)
    const protocolosPendentes = casosSm.filter(
      (c) => c.pipeline_stage === "requerimento_desenvolvimento",
    ).length;

    // Judicializados / Arquivados
    const judicializados = casosSm.filter((c) => JUDICIAL_STAGE_IDS.has(c.pipeline_stage)).length;
    const arquivadosCount = casosSm.filter((c) => c.pipeline_stage === "arquivado").length;

    // SLA de exigências: % dos casos atualmente em exigência ainda dentro do prazo
    const casosEmExigencia = casosSm.filter((c) => c.pipeline_stage === "exigencia");
    const exigenciasDentroPrazo = casosEmExigencia.filter(
      (c) => !c.prazo_exigencia || new Date(c.prazo_exigencia) >= today,
    ).length;
    const slaExigencias =
      casosEmExigencia.length > 0
        ? Math.round((exigenciasDentroPrazo / casosEmExigencia.length) * 100)
        : 100;

    // Tempo médio por colaborador: ciclo completo (entrada → concessão/indeferimento/arquivamento)
    const ciclosPorColaborador: Record<string, { somaDias: number; amostras: number }> = {};
    casosSm.forEach((c) => {
      if (!CONCLUIDO_STAGE_IDS.has(c.pipeline_stage)) return;
      const responsavel = c.responsavel || c.cliente?.responsavel || "Sem atribuição";
      const fim = c.data_concessao || c.data_fechamento || c.updated_at;
      if (!fim || !c.data_entrada) return;
      const dias = (new Date(fim).getTime() - new Date(c.data_entrada).getTime()) / 86400000;
      if (dias < 0) return;
      const bucket = (ciclosPorColaborador[responsavel] ??= { somaDias: 0, amostras: 0 });
      bucket.somaDias += dias;
      bucket.amostras += 1;
    });
    const tempoMedioPorColaborador = Object.entries(ciclosPorColaborador)
      .map(([nome, { somaDias, amostras }]) => ({
        nome,
        mediaDias: Math.round(somaDias / amostras),
        amostras,
      }))
      .sort((a, b) => b.mediaDias - a.mediaDias)
      .slice(0, 8);

    return {
      leadsHoje,
      contratosFechados,
      protocolados,
      emAnalise,
      exigencias,
      indeferidos,
      concedidos,
      valorFaturado,
      taxaConversao,
      taxaConcessao,
      ticketMedio,
      roi,
      fechamentosMes,
      faturamentoMes,
      concessaoPorTese,
      rankingConsultoras,
      funil,
      topOrigens,
      topCampanhas,
      alertas,
      feed: feed.slice(0, 8),
      protocolosPendentes,
      judicializados,
      arquivados: arquivadosCount,
      slaExigencias,
      tempoMedioPorColaborador,
    };
  }, [clientes, casosSm, faturamentos]);

  const formatCurrency = (v: number) =>
    v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-2">
        <div>
          <h1 className="font-heading text-2xl sm:text-3xl font-normal tracking-tight text-foreground">
            Dashboard Executivo
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Central estratégica — Raissa dos Reis Tavares Advocacia
          </p>
        </div>
        <p className="text-xs text-muted-foreground">
          {new Date().toLocaleDateString("pt-BR", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
          })}
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        <KpiCard icon={Users} label="Leads Hoje" value={stats.leadsHoje} accent />
        <KpiCard icon={FileSignature} label="Contratos Fechados" value={stats.contratosFechados} />
        <KpiCard icon={FileCheck} label="Protocolados" value={stats.protocolados} />
        <KpiCard icon={Clock} label="Em Análise" value={stats.emAnalise} />
        <KpiCard
          icon={AlertTriangle}
          label="Exigências"
          value={stats.exigencias}
          warning={stats.exigencias > 0}
        />
        <KpiCard
          icon={Target}
          label="Indeferidos"
          value={stats.indeferidos}
          warning={stats.indeferidos > 0}
        />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6 gap-3">
        <KpiCard icon={Award} label="Concedidos" value={stats.concedidos} accent />
        <KpiCard
          icon={DollarSign}
          label="Faturado (mês)"
          value={formatCurrency(stats.valorFaturado)}
        />
        <KpiCard icon={TrendingUp} label="Conversão" value={`${stats.taxaConversao}%`} />
        <KpiCard icon={Zap} label="Concessão" value={`${stats.taxaConcessao}%`} />
        <KpiCard icon={BarChart3} label="Ticket Médio" value={formatCurrency(stats.ticketMedio)} />
        <KpiCard icon={Activity} label="ROI" value={stats.roi === "—" ? "—" : `${stats.roi}%`} />
      </div>

      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          Operacional
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <KpiCard
            icon={FileClock}
            label="Documentos Pendentes"
            value={documentosPendentes}
            warning={documentosPendentes > 0}
          />
          <KpiCard
            icon={PhoneCall}
            label="Follow-ups Pendentes"
            value={followupsPendentes}
            warning={followupsPendentes > 0}
          />
          <KpiCard
            icon={Gavel}
            label="Protocolos Pendentes"
            value={stats.protocolosPendentes}
            warning={stats.protocolosPendentes > 0}
          />
        </div>
      </div>

      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
          Judicial & SLA
        </h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
          <KpiCard icon={Scale} label="Judicializados" value={stats.judicializados} />
          <KpiCard icon={Archive} label="Arquivados" value={stats.arquivados} />
          <KpiCard
            icon={ShieldCheck}
            label="SLA Exigências no Prazo"
            value={`${stats.slaExigencias}%`}
            warning={stats.slaExigencias < 80}
          />
        </div>
      </div>

      {stats.alertas.length > 0 && (
        <Card className="border-primary/30 bg-primary/[0.03]">
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Bell className="h-4 w-4 text-primary" />
              Alertas Estratégicos
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              {stats.alertas.map((a, i) => (
                <Badge
                  key={i}
                  variant="outline"
                  className={cn(
                    "text-xs py-1 px-3",
                    a.tipo === "danger" && "border-red-400/50 text-red-700 bg-red-50/50",
                    a.tipo === "warning" && "border-amber-400/50 text-amber-700 bg-amber-50/50",
                    a.tipo === "info" && "border-primary/30 text-primary",
                  )}
                >
                  {a.msg}
                </Badge>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Fechamentos por Mês</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.fechamentosMes}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DDD4C720" />
                  <XAxis
                    dataKey="mes"
                    tick={{ fontSize: 11, fill: MUTED }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis tick={{ fontSize: 11, fill: MUTED }} axisLine={false} tickLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: "#FAF8F4",
                      border: "1px solid #DDD4C7",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                  />
                  <Bar dataKey="count" fill={GOLD} radius={[4, 4, 0, 0]} name="Fechamentos" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Faturamento Mensal</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-52">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={stats.faturamentoMes}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#DDD4C720" />
                  <XAxis
                    dataKey="mes"
                    tick={{ fontSize: 11, fill: MUTED }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fontSize: 11, fill: MUTED }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `R$${(v / 1000).toFixed(0)}k`}
                  />
                  <Tooltip
                    contentStyle={{
                      background: "#FAF8F4",
                      border: "1px solid #DDD4C7",
                      borderRadius: 8,
                      fontSize: 12,
                    }}
                    formatter={(v: unknown) => [formatCurrency(Number(v) || 0), "Faturamento"]}
                  />
                  <defs>
                    <linearGradient id="goldGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor={GOLD} stopOpacity={0.3} />
                      <stop offset="95%" stopColor={GOLD} stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <Area
                    type="monotone"
                    dataKey="valor"
                    stroke={GOLD}
                    fill="url(#goldGrad)"
                    strokeWidth={2}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="text-sm">Funil Comercial</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.funil.map((stage, i) => {
                const maxCount = Math.max(...stats.funil.map((s) => s.count), 1);
                const width = (stage.count / maxCount) * 100;
                return (
                  <div key={stage.label} className="flex items-center gap-3">
                    <span className="text-xs text-muted-foreground w-24 truncate">
                      {stage.label}
                    </span>
                    <div className="flex-1 h-7 bg-muted/30 rounded-md overflow-hidden">
                      <div
                        className="h-full rounded-md flex items-center px-3 transition-all duration-700"
                        style={{
                          width: `${Math.max(width, 6)}%`,
                          background: `linear-gradient(90deg, ${GOLD}${i === stats.funil.length - 1 ? "" : "80"}, ${GOLD_SOFT}${i === stats.funil.length - 1 ? "" : "60"})`,
                        }}
                      >
                        <span className="text-[11px] font-semibold text-white drop-shadow-sm">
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
            <CardTitle className="text-sm">Concessão por Tese</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.concessaoPorTese.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">Sem dados</p>
            ) : (
              <div className="h-52">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.concessaoPorTese}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      outerRadius={70}
                      innerRadius={35}
                      strokeWidth={2}
                      stroke="#FAF8F4"
                    >
                      {stats.concessaoPorTese.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        background: "#FAF8F4",
                        border: "1px solid #DDD4C7",
                        borderRadius: 8,
                        fontSize: 11,
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Trophy className="h-4 w-4 text-primary" /> Ranking Consultoras
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.rankingConsultoras.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Sem dados</p>
            ) : (
              <div className="space-y-2.5">
                {stats.rankingConsultoras.map(([nome, data], i) => (
                  <div
                    key={nome}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold",
                          i === 0
                            ? "bg-primary/20 text-primary"
                            : i === 1
                              ? "bg-primary/10 text-primary/70"
                              : "bg-muted text-muted-foreground",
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
            <CardTitle className="text-sm flex items-center gap-2">
              <Flame className="h-4 w-4 text-primary" /> Top Campanhas
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.topCampanhas.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Sem dados</p>
            ) : (
              <div className="space-y-2.5">
                {stats.topCampanhas.map(([camp, data]) => {
                  const taxa =
                    data.total > 0 ? ((data.fechados / data.total) * 100).toFixed(0) : "0";
                  return (
                    <div
                      key={camp}
                      className="flex items-center justify-between p-2.5 rounded-lg bg-muted/20 hover:bg-muted/30 transition-colors"
                    >
                      <span className="text-sm truncate mr-2 max-w-[140px]">{camp}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-muted-foreground">
                          {data.fechados}/{data.total}
                        </span>
                        <Badge variant="outline" className="text-[10px] px-1.5">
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

        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="h-4 w-4 text-primary" /> Feed Executivo
            </CardTitle>
          </CardHeader>
          <CardContent>
            {stats.feed.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                Nenhuma movimentação recente
              </p>
            ) : (
              <div className="space-y-2">
                {stats.feed.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-2.5 p-2 rounded-lg hover:bg-muted/20 transition-colors"
                  >
                    <div
                      className={cn(
                        "w-2 h-2 rounded-full mt-1.5 flex-shrink-0",
                        item.tipo === "contrato" && "bg-green-500",
                        item.tipo === "protocolo" && "bg-primary",
                        item.tipo === "concessao" && "bg-emerald-500",
                      )}
                    />
                    <div className="min-w-0">
                      <p className="text-xs leading-relaxed truncate">{item.msg}</p>
                      <p className="text-[10px] text-muted-foreground mt-0.5">
                        {item.date.toLocaleDateString("pt-BR")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Origem dos Leads</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.topOrigens.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Sem dados</p>
            ) : (
              <div className="space-y-2">
                {stats.topOrigens.map(([origem, data]) => (
                  <div
                    key={origem}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-muted/20"
                  >
                    <div>
                      <span className="text-sm font-medium">{origem}</span>
                      <span className="text-xs text-muted-foreground ml-2">{data.count} leads</span>
                    </div>
                    <span className="text-sm font-semibold text-primary">
                      {formatCurrency(data.faturamento)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm">Rankings por Tese</CardTitle>
          </CardHeader>
          <CardContent>
            {stats.concessaoPorTese.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">Sem dados</p>
            ) : (
              <div className="space-y-2">
                {stats.concessaoPorTese.map((t, i) => (
                  <div
                    key={i}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-muted/20"
                  >
                    <span className="text-sm">{t.name}</span>
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-muted-foreground">
                        {t.value}/{t.total}
                      </span>
                      <Badge variant="outline" className="text-[10px] px-1.5">
                        {t.total > 0 ? ((t.value / t.total) * 100).toFixed(0) : 0}%
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Gauge className="h-4 w-4 text-primary" /> Tempo Médio por Etapa
            </CardTitle>
          </CardHeader>
          <CardContent>
            {temposPorEtapa.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                Sem movimentações registradas nos últimos 6 meses
              </p>
            ) : (
              <div className="space-y-2">
                {temposPorEtapa.map((t) => (
                  <div
                    key={t.etapa}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-muted/20"
                  >
                    <span className="text-sm truncate mr-2">{t.etapa}</span>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-xs text-muted-foreground">{t.amostras} caso(s)</span>
                      <Badge variant="outline" className="text-[10px] px-1.5">
                        {t.mediaDias}d
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Trophy className="h-4 w-4 text-primary" /> Produtividade da Equipe (30 dias)
            </CardTitle>
          </CardHeader>
          <CardContent>
            {produtividade.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-6">
                Nenhuma tarefa concluída nos últimos 30 dias
              </p>
            ) : (
              <div className="space-y-2">
                {produtividade.map((p) => (
                  <div
                    key={p.nome}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-muted/20"
                  >
                    <span className="text-sm truncate mr-2">{p.nome}</span>
                    <span className="text-sm font-semibold text-primary flex-shrink-0">
                      {p.concluidas} tarefa(s)
                    </span>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm flex items-center gap-2">
            <Clock className="h-4 w-4 text-primary" /> Tempo Médio por Colaborador (ciclo completo)
          </CardTitle>
        </CardHeader>
        <CardContent>
          {stats.tempoMedioPorColaborador.length === 0 ? (
            <p className="text-sm text-muted-foreground text-center py-6">
              Sem casos concluídos (concedidos, indeferidos ou arquivados) para medir
            </p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
              {stats.tempoMedioPorColaborador.map((c) => (
                <div key={c.nome} className="p-2.5 rounded-lg bg-muted/20">
                  <p className="text-sm font-medium truncate">{c.nome}</p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {c.mediaDias} dias em média · {c.amostras} caso(s)
                  </p>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
  accent,
  warning,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  accent?: boolean;
  warning?: boolean;
}) {
  return (
    <Card
      className={cn(
        "border-border/60 hover:shadow-md transition-shadow duration-300",
        warning && "border-red-300/50",
      )}
    >
      <CardContent className="p-3.5">
        <div className="flex items-center gap-2 mb-1.5">
          <div
            className={cn(
              "w-7 h-7 rounded-lg flex items-center justify-center",
              warning ? "bg-red-50 text-red-500" : accent ? "bg-primary/15" : "bg-primary/8",
            )}
          >
            <Icon className={cn("h-3.5 w-3.5", warning ? "text-red-500" : "text-primary")} />
          </div>
        </div>
        <div
          className={cn(
            "text-lg font-semibold tracking-tight",
            warning ? "text-red-600" : "text-foreground",
          )}
        >
          {value}
        </div>
        <div className="text-[10px] text-muted-foreground mt-0.5 leading-tight">{label}</div>
      </CardContent>
    </Card>
  );
}
