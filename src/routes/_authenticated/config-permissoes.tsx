import { createFileRoute } from "@tanstack/react-router";
import { Shield } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/config-permissoes")({
  component: () => (
    <ModulePage
      title="Permissões"
      description="Configuração de permissões e níveis de acesso."
      icon={Shield}
    />
  ),
});
