import { createFileRoute } from "@tanstack/react-router";
import { Palmtree } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/ferias")({
  component: () => (
    <ModulePage
      title="Férias"
      description="Controle e planejamento de férias da equipe."
      icon={Palmtree}
    />
  ),
});
