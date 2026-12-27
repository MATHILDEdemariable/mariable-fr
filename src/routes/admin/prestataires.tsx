import { createFileRoute } from "@tanstack/react-router";
import AdminPrestataires from "@/pages/admin/Prestataires";

export const Route = createFileRoute("/admin/prestataires")({
  component: AdminPrestataires,
});
