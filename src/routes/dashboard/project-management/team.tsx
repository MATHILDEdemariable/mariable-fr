import { createFileRoute } from "@tanstack/react-router";
import ProjectTeamManager from "@/components/project-management/ProjectTeamManager";

export const Route = createFileRoute("/dashboard/project-management/team")({
  component: ProjectTeamManager,
});
