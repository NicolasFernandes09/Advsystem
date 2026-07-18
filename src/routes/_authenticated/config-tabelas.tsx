import { createFileRoute } from "@tanstack/react-router";
import { Table } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/config-tabelas")({
  component: () => (
    <ModulePage
      title="Tabelas Auxiliares"
      description="Gestão de tabelas auxiliares do sistema."
      icon={Table}
    />
  ),
});
