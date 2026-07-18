import { createFileRoute } from "@tanstack/react-router";
import { Gauge } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/produtividade")({
  component: () => (
    <ModulePage
      title="Produtividade"
      description="Métricas e indicadores de produtividade."
      icon={Gauge}
    />
  ),
});
