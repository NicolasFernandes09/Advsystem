import { createFileRoute } from "@tanstack/react-router";
import { Settings } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/config-usuarios")({
  component: () => (
    <ModulePage
      title="Usuários"
      description="Gerenciamento de usuários do sistema."
      icon={Settings}
    />
  ),
});
