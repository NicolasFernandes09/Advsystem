import { createFileRoute } from "@tanstack/react-router";
import { BookMarked } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/ia-jurisprudencia")({
  component: () => (
    <ModulePage
      title="Jurisprudência IA"
      description="Pesquisa inteligente de jurisprudência."
      icon={BookMarked}
    />
  ),
});
