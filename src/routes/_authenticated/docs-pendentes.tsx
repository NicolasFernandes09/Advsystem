import { createFileRoute } from "@tanstack/react-router";
import { FileClock } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/docs-pendentes")({
  component: () => (
    <ModulePage
      title="Documentos Pendentes"
      description="Documentos aguardando ação."
      icon={FileClock}
    />
  ),
});
