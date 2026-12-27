import { createFileRoute } from "@tanstack/react-router";
import ProjectPlanningContent from "@/components/project-management/ProjectPlanningContent";
import { useProjectCoordination } from "@/hooks/useProjectCoordination";

function ProjectPlanningRoute() {
  const { coordination } = useProjectCoordination();
  return <ProjectPlanningContent coordinationId={coordination?.id || ''} />;
}

export const Route = createFileRoute("/dashboard/project-management/planning")({
  component: ProjectPlanningRoute,
});
