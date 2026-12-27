import { createFileRoute } from "@tanstack/react-router";
import AdminPartenariats from "@/pages/admin/Partenariats";

export const Route = createFileRoute("/admin/partenariats")({
  component: AdminPartenariats,
});
