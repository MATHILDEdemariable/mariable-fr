import { createFileRoute } from "@tanstack/react-router";
import ProjectSummary from "@/components/dashboard/ProjectSummary";

export const Route = createFileRoute("/dashboard/")({
  component: ProjectSummary,
});
