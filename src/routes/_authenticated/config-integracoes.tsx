import { createFileRoute } from "@tanstack/react-router";
import { Plug } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/config-integracoes")({
  component: () => (
    <ModulePage
      title="Integrações"
      description="Configuração de integrações com sistemas externos."
      icon={Plug}
    />
  ),
});
