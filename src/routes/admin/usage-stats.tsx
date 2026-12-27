import { createFileRoute } from "@tanstack/react-router";
import AdminUsageStats from "@/pages/admin/UsageStats";

export const Route = createFileRoute("/admin/usage-stats")({
  component: AdminUsageStats,
});
