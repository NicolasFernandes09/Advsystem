import { createFileRoute } from "@tanstack/react-router";
import { Funnel } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/funil")({
  component: () => (
    <ModulePage
      title="Funil"
      description="Funil de conversão de marketing."
      icon={Funnel}
    />
  ),
});
