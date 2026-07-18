import { createFileRoute } from "@tanstack/react-router";
import { Briefcase } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/ia-resumo")({
  component: () => (
    <ModulePage
      title="Resumo de Processos"
      description="Resumos inteligentes de processos."
      icon={Briefcase}
    />
  ),
});
