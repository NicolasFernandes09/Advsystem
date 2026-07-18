import { createFileRoute } from "@tanstack/react-router";
import { Key } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/config-apis")({
  component: () => (
    <ModulePage
      title="APIs"
      description="Gestão de chaves e conexões de API."
      icon={Key}
    />
  ),
});
