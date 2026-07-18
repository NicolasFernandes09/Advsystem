import { createFileRoute } from "@tanstack/react-router";
import { CalendarOff } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/folgas")({
  component: () => (
    <ModulePage
      title="Folgas"
      description="Gestão de folgas e compensações."
      icon={CalendarOff}
    />
  ),
});
