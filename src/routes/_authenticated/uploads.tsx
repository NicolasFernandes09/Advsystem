import { createFileRoute } from "@tanstack/react-router";
import { DocumentosManager } from "@/components/documentos/documentos-manager";

export const Route = createFileRoute("/_authenticated/uploads")({
  component: () => (
    <div className="flex-1 p-4 sm:p-6 lg:p-8">
      <DocumentosManager />
    </div>
  ),
});
