import { createFileRoute } from "@tanstack/react-router";
import { ContratosManager } from "@/components/contratos/contratos-manager";

export const Route = createFileRoute("/_authenticated/doc-contratos")({
  component: () => (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <ContratosManager
        statusFilter="assinado"
        title="Contratos Assinados"
        description="Arquivo de contratos já assinados pelo cliente"
      />
    </div>
  ),
});
