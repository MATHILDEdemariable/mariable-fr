import { createFileRoute } from "@tanstack/react-router";
import AdminSatisfactionUtilisateurs from "@/pages/admin/SatisfactionUtilisateurs";

export const Route = createFileRoute("/admin/satisfaction")({
  component: AdminSatisfactionUtilisateurs,
});
