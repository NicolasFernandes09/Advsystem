import { createFileRoute } from "@tanstack/react-router";
import { Medal } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/ranking")({
  component: () => (
    <ModulePage
      title="Ranking"
      description="Ranking de desempenho da equipe."
      icon={Medal}
    />
  ),
});
