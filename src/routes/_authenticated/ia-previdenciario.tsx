import { createFileRoute } from "@tanstack/react-router";
import { Bot } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/ia-previdenciario")({
  component: () => (
    <ModulePage
      title="Assistente Previdenciário"
      description="IA especializada em direito previdenciário."
      icon={Bot}
    />
  ),
});
