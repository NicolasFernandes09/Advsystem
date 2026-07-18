import { createFileRoute } from "@tanstack/react-router";
import { PenTool } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/ia-peticoes")({
  component: () => (
    <ModulePage
      title="Gerador de Petições"
      description="Geração automatizada de petições."
      icon={PenTool}
    />
  ),
});
