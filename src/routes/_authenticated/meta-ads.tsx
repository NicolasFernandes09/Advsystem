import { createFileRoute } from "@tanstack/react-router";
import { PieChart } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/meta-ads")({
  component: () => (
    <ModulePage
      title="Meta Ads"
      description="Gestão e análise de campanhas no Meta (Facebook/Instagram)."
      icon={PieChart}
    />
  ),
});
