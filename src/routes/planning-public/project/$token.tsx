import { createFileRoute } from "@tanstack/react-router";
import PlanningPublicProject from "@/pages/PlanningPublicProject";

export const Route = createFileRoute("/planning-public/project/$token")({
  component: PlanningPublicProject,
});
