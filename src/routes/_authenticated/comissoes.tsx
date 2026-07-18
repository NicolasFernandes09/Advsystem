import { createFileRoute } from "@tanstack/react-router";
import { Percent } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/comissoes")({
  component: () => (
    <ModulePage
      title="Comissões"
      description="Controle de comissões e repasses."
      icon={Percent}
    />
  ),
});
