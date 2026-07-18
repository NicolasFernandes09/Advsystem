import { createFileRoute } from "@tanstack/react-router";
import { FileSignature } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/contratos")({
  component: () => (
    <ModulePage
      title="Contratos"
      description="Gestão de contratos e documentos contratuais."
      icon={FileSignature}
    />
  ),
});
