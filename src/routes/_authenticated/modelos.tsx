import { createFileRoute } from "@tanstack/react-router";
import { FolderOpen } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/modelos")({
  component: () => (
    <ModulePage
      title="Modelos"
      description="Modelos de documentos jurídicos."
      icon={FolderOpen}
    />
  ),
});
