import { createFileRoute } from "@tanstack/react-router";
import AdminSystemCheck from "@/pages/admin/SystemCheck";

export const Route = createFileRoute("/admin/system-check")({
  component: AdminSystemCheck,
});
