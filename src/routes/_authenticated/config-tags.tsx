import { createFileRoute } from "@tanstack/react-router";
import { Tag } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/config-tags")({
  component: () => (
    <ModulePage
      title="Tags"
      description="Gestão de tags e categorias."
      icon={Tag}
    />
  ),
});
