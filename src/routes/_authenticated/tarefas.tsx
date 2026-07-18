import { createFileRoute } from "@tanstack/react-router";
import { ListTodo } from "lucide-react";
import { ModulePage } from "@/components/module-page";

export const Route = createFileRoute("/_authenticated/tarefas")({
  component: () => (
    <ModulePage
      title="Tarefas"
      description="Gestão de tarefas e atividades da equipe."
      icon={ListTodo}
    />
  ),
});
