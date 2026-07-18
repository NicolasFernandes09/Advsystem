import { createFileRoute } from "@tanstack/react-router";
import { PhoneCall } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/followup")({
  component: () => (
    <ModulePage
      title="Follow-up"
      description="Gestão de follow-ups e acompanhamentos."
      icon={PhoneCall}
    />
  ),
});
