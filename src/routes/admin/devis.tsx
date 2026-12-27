import { createFileRoute } from "@tanstack/react-router";
import AdminDevisProfessionnels from "@/pages/admin/DevisProfessionnels";

export const Route = createFileRoute("/admin/devis")({
  component: AdminDevisProfessionnels,
});
