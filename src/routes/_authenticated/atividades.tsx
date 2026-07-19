import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Activity, ArrowRightLeft, ShieldCheck, KeyRound } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useAtividades, type AtividadeTipo } from "@/hooks/use-atividades";

export const Route = createFileRoute("/_authenticated/atividades")({
  component: AtividadesPage,
});

type Filtro = "todos" | AtividadeTipo;

const FILTROS: { id: Filtro; label: string }[] = [
  { id: "todos", label: "Tudo" },
  { id: "negocio", label: "Movimentações" },
  { id: "tecnico", label: "Alterações" },
  { id: "acesso", label: "Acessos" },
];

const TIPO_CONFIG: Record<AtividadeTipo, { icon: typeof ArrowRightLeft; color: string }> = {
  negocio: { icon: ArrowRightLeft, color: "bg-blue-500/10 text-blue-600" },
  tecnico: { icon: ShieldCheck, color: "bg-amber-500/10 text-amber-600" },
  acesso: { icon: KeyRound, color: "bg-emerald-500/10 text-emerald-600" },
};

function AtividadesPage() {
  const { atividades, loading } = useAtividades();
  const [filtro, setFiltro] = useState<Filtro>("todos");

  const filtradas = useMemo(
    () => (filtro === "todos" ? atividades : atividades.filter((a) => a.tipo === filtro)),
    [atividades, filtro],
  );

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <div className="mb-5">
        <h1 className="font-heading text-2xl font-normal tracking-tight text-foreground flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          Atividades Recentes
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Linha do tempo consolidada de movimentações, alterações técnicas e acessos
        </p>
      </div>

      <div className="flex gap-1.5 mb-4">
        {FILTROS.map((f) => (
          <button
            key={f.id}
            onClick={() => setFiltro(f.id)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
              filtro === f.id
                ? "bg-primary text-primary-foreground shadow-sm"
                : "bg-muted/40 text-muted-foreground hover:bg-muted",
            )}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent mx-auto" />
      ) : filtradas.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center text-sm text-muted-foreground">
            {filtro === "acesso"
              ? "Nenhum acesso registrado (ou visível apenas para administradores)"
              : "Nenhuma atividade registrada ainda"}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-1.5">
          {filtradas.map((a) => {
            const config = TIPO_CONFIG[a.tipo];
            const Icon = config.icon;
            return (
              <div
                key={a.id}
                className="flex items-start gap-3 p-3 rounded-xl border border-border/60 bg-card"
              >
                <div
                  className={cn(
                    "w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5",
                    config.color,
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-foreground">{a.mensagem}</p>
                  <p className="text-[11px] text-muted-foreground mt-0.5">
                    {a.autor} ·{" "}
                    {new Date(a.created_at).toLocaleString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
