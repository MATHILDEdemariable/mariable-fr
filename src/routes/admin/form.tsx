import { createFileRoute } from "@tanstack/react-router";
import AdminForm from "@/pages/admin/FormAdmin";

export const Route = createFileRoute("/admin/form")({
  component: AdminForm,
});
