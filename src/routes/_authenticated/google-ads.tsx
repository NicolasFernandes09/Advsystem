import { createFileRoute } from "@tanstack/react-router";
import { MousePointerClick } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/google-ads")({
  component: () => (
    <ModulePage
      title="Google Ads"
      description="Gestão e análise de campanhas no Google Ads."
      icon={MousePointerClick}
    />
  ),
});
