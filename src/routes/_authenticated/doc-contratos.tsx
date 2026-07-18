import { createFileRoute } from "@tanstack/react-router";
import { FileText } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/doc-contratos")({
  component: () => (
    <ModulePage
      title="Contratos"
      description="Gestão de contratos e documentos."
      icon={FileText}
    />
  ),
});
