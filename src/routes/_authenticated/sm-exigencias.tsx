import { createFileRoute } from "@tanstack/react-router";
import { SmAlertas } from "@/components/sm/sm-alertas";
import { useSmClientes } from "@/hooks/use-sm-clientes";

export const Route = createFileRoute("/_authenticated/sm-exigencias")({
  component: SmExigenciasPage,
});

function SmExigenciasPage() {
  const { clientes, loading } = useSmClientes();
  if (loading)
    return (
      <div className="flex items-center justify-center flex-1 p-10">
        <div className="h-8 w-8 animate-spin rounded-full border-2 border-primary border-t-transparent" />
      </div>
    );
  return (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <SmAlertas clientes={clientes} />
    </div>
  );
}
