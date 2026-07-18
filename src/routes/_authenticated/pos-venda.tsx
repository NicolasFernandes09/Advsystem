import { createFileRoute } from "@tanstack/react-router";
import { HeartHandshake } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/pos-venda")({
  component: () => (
    <ModulePage
      title="Pós-venda"
      description="Acompanhamento e relacionamento pós-venda."
      icon={HeartHandshake}
    />
  ),
});
