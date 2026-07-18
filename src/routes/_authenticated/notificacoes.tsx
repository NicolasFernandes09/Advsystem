import { createFileRoute } from "@tanstack/react-router";
import { Bell } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/notificacoes")({
  component: () => (
    <ModulePage
      title="Notificações"
      description="Central de notificações e alertas."
      icon={Bell}
    />
  ),
});
