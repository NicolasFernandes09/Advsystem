import { createFileRoute } from "@tanstack/react-router";
import { Target } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/metas")({
  component: () => (
    <ModulePage
      title="Metas"
      description="Gestão de metas da equipe."
      icon={Target}
    />
  ),
});
