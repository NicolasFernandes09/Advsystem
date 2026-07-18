import { createFileRoute } from "@tanstack/react-router";
import { CircleDot } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/config-status")({
  component: () => (
    <ModulePage
      title="Status"
      description="Configuração de status do sistema."
      icon={CircleDot}
    />
  ),
});
