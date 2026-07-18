import { createFileRoute } from "@tanstack/react-router";
import { FileSignature } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/procuracoes")({
  component: () => (
    <ModulePage
      title="Procurações"
      description="Gestão de procurações."
      icon={FileSignature}
    />
  ),
});
