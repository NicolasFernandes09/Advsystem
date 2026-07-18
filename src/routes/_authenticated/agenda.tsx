import { createFileRoute } from "@tanstack/react-router";
import { Calendar } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/agenda")({
  component: () => (
    <ModulePage
      title="Agenda"
      description="Agenda e compromissos do escritório."
      icon={Calendar}
    />
  ),
});
