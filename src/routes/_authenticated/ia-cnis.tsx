import { createFileRoute } from "@tanstack/react-router";
import { ScanLine } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/ia-cnis")({
  component: () => (
    <ModulePage
      title="Análise de CNIS"
      description="Análise automatizada de CNIS."
      icon={ScanLine}
    />
  ),
});
