import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import {
  Bot,
  Search,
  Sparkles,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  HelpCircle,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useCasosSm } from "@/hooks/use-casos-sm";
import { useIaAnalises } from "@/hooks/use-ia-analises";
import type { IaResultado } from "@/lib/types";

export const Route = createFileRoute("/_authenticated/ia-previdenciario")({
  component: IaPrevidenciarioPage,
});

const RESULTADO_CONFIG: Record<
  IaResultado,
  { label: string; color: string; icon: typeof CheckCircle2 }
> = {
  viavel: {
    label: "Viável",
    color: "bg-emerald-500/10 text-emerald-700 border-emerald-200",
    icon: CheckCircle2,
  },
  nao_viavel: {
    label: "Não viável",
    color: "bg-red-500/10 text-red-700 border-red-200",
    icon: XCircle,
  },
  inconclusivo: {
    label: "Inconclusivo",
    color: "bg-amber-500/10 text-amber-700 border-amber-200",
    icon: HelpCircle,
  },
};

function IaPrevidenciarioPage() {
  const { casos, loading } = useCasosSm();
  const [search, setSearch] = useState("");
  const [casoId, setCasoId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    if (!search) return casos;
    const q = search.toLowerCase();
    return casos.filter((c) => c.cliente?.nome.toLowerCase().includes(q));
  }, [casos, search]);

  const caso = casos.find((c) => c.id === casoId) ?? null;
  const { analises, ultima, analisar, analisando } = useIaAnalises(casoId);

  const [form, setForm] = useState({ numContribuicoesValidas: "", ultimaContribuicao: "" });

  function handleAnalisar() {
    if (!caso) return;
    analisar({
      categoriaSegurada: caso.categoria_segurada,
      dpp: caso.dpp,
      dataParto: caso.data_parto,
      numContribuicoesValidas: form.numContribuicoesValidas
        ? parseInt(form.numContribuicoesValidas, 10)
        : caso.num_contribuicoes_validas,
      ultimaContribuicao: form.ultimaContribuicao || caso.ultima_contribuicao,
    });
  }

  if (loading)
    return (
      <div className="flex items-center justify-center flex-1 p-10">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mb-6 flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10">
          <Bot className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground">
            Assistente Previdenciário
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Pré-triagem de viabilidade de Salário-Maternidade — motor de regras (Fase 7, sem IA
            generativa ainda)
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle className="text-sm">Selecionar caso</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="relative mb-3">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Buscar cliente..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9 h-9"
              />
            </div>
            <div className="space-y-1.5 max-h-[480px] overflow-y-auto">
              {filtered.map((c) => (
                <button
                  key={c.id}
                  onClick={() => setCasoId(c.id)}
                  className={cn(
                    "w-full text-left p-2.5 rounded-lg border text-sm transition-colors",
                    casoId === c.id
                      ? "border-primary bg-primary/5"
                      : "border-border/60 hover:bg-muted/30",
                  )}
                >
                  <p className="font-medium truncate">{c.cliente?.nome ?? "—"}</p>
                  <p className="text-[11px] text-muted-foreground">
                    {c.categoria_segurada ?? "categoria não informada"}
                  </p>
                </button>
              ))}
              {filtered.length === 0 && (
                <p className="text-xs text-muted-foreground text-center py-6">
                  Nenhum caso encontrado
                </p>
              )}
            </div>
          </CardContent>
        </Card>

        <div className="lg:col-span-2 space-y-4">
          {!caso ? (
            <Card>
              <CardContent className="py-20 text-center text-sm text-muted-foreground">
                Selecione um caso à esquerda para analisar
              </CardContent>
            </Card>
          ) : (
            <>
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm">Dados de entrada — {caso.cliente?.nome}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="grid grid-cols-2 gap-3 text-xs text-muted-foreground">
                    <p>
                      <strong className="text-foreground">Categoria:</strong>{" "}
                      {caso.categoria_segurada ?? "—"}
                    </p>
                    <p>
                      <strong className="text-foreground">DPP / Parto:</strong>{" "}
                      {caso.data_parto ?? caso.dpp ?? "—"}
                    </p>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Nº contribuições válidas</Label>
                      <Input
                        type="number"
                        placeholder={String(caso.num_contribuicoes_validas ?? 0)}
                        value={form.numContribuicoesValidas}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, numContribuicoesValidas: e.target.value }))
                        }
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Última contribuição</Label>
                      <Input
                        type="date"
                        value={form.ultimaContribuicao || caso.ultima_contribuicao || ""}
                        onChange={(e) =>
                          setForm((p) => ({ ...p, ultimaContribuicao: e.target.value }))
                        }
                      />
                    </div>
                  </div>
                  <Button onClick={handleAnalisar} disabled={analisando} className="gap-1.5 w-full">
                    <Sparkles className="h-4 w-4" />
                    {analisando ? "Analisando..." : "Analisar viabilidade"}
                  </Button>
                </CardContent>
              </Card>

              {ultima && (
                <Card className="border-primary/30">
                  <CardHeader>
                    <CardTitle className="text-sm">Resultado</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Badge
                      variant="outline"
                      className={cn(
                        "text-xs gap-1.5",
                        RESULTADO_CONFIG[ultima.resultado ?? "inconclusivo"].color,
                      )}
                    >
                      {(() => {
                        const Icon = RESULTADO_CONFIG[ultima.resultado ?? "inconclusivo"].icon;
                        return <Icon className="h-3.5 w-3.5" />;
                      })()}
                      {RESULTADO_CONFIG[ultima.resultado ?? "inconclusivo"].label}
                    </Badge>
                    {ultima.tese_sugerida && (
                      <p className="text-sm">
                        <strong>Tese sugerida:</strong> {ultima.tese_sugerida}
                      </p>
                    )}
                    {ultima.risco && (
                      <p className="text-sm flex items-start gap-1.5">
                        <AlertTriangle className="h-4 w-4 text-amber-500 flex-shrink-0 mt-0.5" />
                        <span>
                          <strong>Risco:</strong> {ultima.risco}
                        </span>
                      </p>
                    )}
                    {ultima.complementacao_necessaria && (
                      <p className="text-sm text-muted-foreground">
                        <strong>Complementação necessária:</strong>{" "}
                        {ultima.complementacao_necessaria}
                      </p>
                    )}
                  </CardContent>
                </Card>
              )}

              {analises.length > 1 && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm">Histórico de análises</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    {analises.slice(1).map((a) => (
                      <div
                        key={a.id}
                        className="flex items-center justify-between p-2 rounded-lg bg-muted/20 text-xs"
                      >
                        <span>{new Date(a.created_at).toLocaleString("pt-BR")}</span>
                        <Badge
                          variant="outline"
                          className={cn(
                            "text-[10px]",
                            RESULTADO_CONFIG[a.resultado ?? "inconclusivo"].color,
                          )}
                        >
                          {RESULTADO_CONFIG[a.resultado ?? "inconclusivo"].label}
                        </Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
