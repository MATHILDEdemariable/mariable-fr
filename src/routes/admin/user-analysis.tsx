import { createFileRoute } from "@tanstack/react-router";
import AdminUserAnalysis from "@/pages/admin/UserAnalysis";

export const Route = createFileRoute("/admin/user-analysis")({
  component: AdminUserAnalysis,
});
