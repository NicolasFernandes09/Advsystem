import { createFileRoute } from "@tanstack/react-router";
import { AgendaManager } from "@/components/agenda/agenda-manager";

export const Route = createFileRoute("/_authenticated/agenda")({
  component: () => (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <AgendaManager />
    </div>
  ),
});
