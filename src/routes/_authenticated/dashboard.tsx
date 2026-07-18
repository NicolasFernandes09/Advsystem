import { createFileRoute } from "@tanstack/react-router";
import { ExecutiveDashboard } from "@/components/dashboard/executive-dashboard";
import { useClientes } from "@/hooks/use-clientes";
import { useCasosSm } from "@/hooks/use-casos-sm";
import { useFaturamentos } from "@/hooks/use-faturamentos";
import { useDocumentos } from "@/hooks/use-documentos";
import { useFollowups } from "@/hooks/use-followups";
import { useTemposPorEtapa, useProdutividadeEquipe } from "@/hooks/use-dashboard-extras";

export const Route = createFileRoute("/_authenticated/dashboard")({
  component: DashboardPage,
});

function DashboardPage() {
  const { clientes, loading: l1 } = useClientes();
  const { casos, loading: l2 } = useCasosSm();
  const { faturamentos, loading: l3 } = useFaturamentos();
  const { count: documentosPendentes, loading: l4 } = useDocumentos({ status: "pendente" });
  const { count: followupsPendentes, loading: l5 } = useFollowups("pendente");
  const { temposPorEtapa } = useTemposPorEtapa();
  const { produtividade } = useProdutividadeEquipe();

  if (l1 || l2 || l3 || l4 || l5) {
    return (
      <div className="flex items-center justify-center flex-1 p-10">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  }

  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <ExecutiveDashboard
        clientes={clientes}
        casosSm={casos}
        faturamentos={faturamentos}
        documentosPendentes={documentosPendentes}
        followupsPendentes={followupsPendentes}
        temposPorEtapa={temposPorEtapa}
        produtividade={produtividade}
      />
    </div>
  );
}
