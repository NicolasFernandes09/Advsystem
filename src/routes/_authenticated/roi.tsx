import { createFileRoute } from "@tanstack/react-router";
import { DollarSign } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/roi")({
  component: () => (
    <ModulePage
      title="ROI"
      description="Retorno sobre investimento em marketing."
      icon={DollarSign}
    />
  ),
});
