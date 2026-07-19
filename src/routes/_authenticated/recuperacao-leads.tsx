import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { UserRoundX, Phone, MapPin, Calendar, RotateCcw } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useClientes } from "@/hooks/use-clientes";
import { PIPELINE_STAGES } from "@/lib/crm-types";

export const Route = createFileRoute("/_authenticated/recuperacao-leads")({
  component: RecuperacaoLeadsPage,
});

const MOTIVOS = new Set(["nao_fechou", "nao_qualificado"]);
const STAGE_LABELS = Object.fromEntries(PIPELINE_STAGES.map((s) => [s.id, s.label]));

function diasParados(dataIso: string) {
  return Math.floor((Date.now() - new Date(dataIso).getTime()) / 86400000);
}

function RecuperacaoLeadsPage() {
  const { clientes, loading, updateStage } = useClientes();
  const [reengajando, setReengajando] = useState<string | null>(null);

  const leadsParaRecuperar = useMemo(
    () =>
      clientes
        .filter((c) => MOTIVOS.has(c.pipeline_stage))
        .sort((a, b) => new Date(a.updated_at).getTime() - new Date(b.updated_at).getTime()),
    [clientes],
  );

  function handleReengajar(id: string) {
    setReengajando(id);
    updateStage(id, "lead_novo");
    setReengajando(null);
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center flex-1 p-10">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mb-6">
        <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground flex items-center gap-2">
          <UserRoundX className="h-5 w-5 text-primary" />
          Recuperação de Leads
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {leadsParaRecuperar.length} lead(s) não fechado(s) ou não qualificado(s) — ordenados do
          mais antigo para o mais recente
        </p>
      </div>

      {leadsParaRecuperar.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-sm text-muted-foreground">
            Nenhum lead parado em "Não Fechou" ou "Não Qualificado" no momento
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {leadsParaRecuperar.map((c) => {
            const dias = diasParados(c.updated_at);
            return (
              <Card key={c.id} className="border-border/60">
                <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-medium">{c.nome}</h3>
                      <Badge variant="outline" className="text-[10px]">
                        {STAGE_LABELS[c.pipeline_stage] ?? c.pipeline_stage}
                      </Badge>
                      {dias > 30 && (
                        <Badge
                          variant="outline"
                          className="text-[10px] border-red-300 text-red-600 bg-red-50/50"
                        >
                          {dias} dias parado
                        </Badge>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-3 mt-1.5 text-[11px] text-muted-foreground">
                      {c.telefone && (
                        <span className="flex items-center gap-1">
                          <Phone className="h-3 w-3" />
                          {c.telefone}
                        </span>
                      )}
                      {(c.cidade || c.estado) && (
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {[c.cidade, c.estado].filter(Boolean).join("/")}
                        </span>
                      )}
                      <span className="flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        Entrou em {new Date(c.data_entrada).toLocaleDateString("pt-BR")}
                      </span>
                      {c.origem && <span>{c.origem}</span>}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    className="gap-1.5 flex-shrink-0"
                    disabled={reengajando === c.id}
                    onClick={() => handleReengajar(c.id)}
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Reengajar
                  </Button>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
