import { createFileRoute } from "@tanstack/react-router";
import { Target } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/campanhas")({
  component: () => (
    <ModulePage
      title="Campanhas"
      description="Criação e acompanhamento de campanhas de marketing."
      icon={Target}
    />
  ),
});
