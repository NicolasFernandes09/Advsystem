import { createFileRoute } from "@tanstack/react-router";
import { UserRoundX } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/recuperacao-leads")({
  component: () => (
    <ModulePage
      title="Recuperação de Leads"
      description="Gestão de leads inativos e recuperação."
      icon={UserRoundX}
    />
  ),
});
