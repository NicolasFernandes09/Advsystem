import { createFileRoute } from "@tanstack/react-router";
import { FileUp } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/uploads")({
  component: () => (
    <ModulePage
      title="Uploads"
      description="Gestão de arquivos enviados."
      icon={FileUp}
    />
  ),
});
