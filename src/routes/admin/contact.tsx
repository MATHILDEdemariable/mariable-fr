import { createFileRoute } from "@tanstack/react-router";
import AdminContactRequests from "@/pages/admin/ContactRequests";

export const Route = createFileRoute("/admin/contact")({
  component: AdminContactRequests,
});
