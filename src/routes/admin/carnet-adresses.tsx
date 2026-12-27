import { createFileRoute } from "@tanstack/react-router";
import AdminCarnetAdresses from "@/pages/admin/CarnetAdresses";

export const Route = createFileRoute("/admin/carnet-adresses")({
  component: AdminCarnetAdresses,
});
