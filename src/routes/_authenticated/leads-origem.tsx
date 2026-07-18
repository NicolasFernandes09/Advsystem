import { createFileRoute } from "@tanstack/react-router";
import { MapPin } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/leads-origem")({
  component: () => (
    <ModulePage
      title="Leads por Origem"
      description="Análise de leads segmentados por origem."
      icon={MapPin}
    />
  ),
});
