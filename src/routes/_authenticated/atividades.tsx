import { createFileRoute } from "@tanstack/react-router";
import { Activity } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/atividades")({
  component: () => (
    <ModulePage
      title="Atividades Recentes"
      description="Histórico de atividades recentes."
      icon={Activity}
    />
  ),
});
