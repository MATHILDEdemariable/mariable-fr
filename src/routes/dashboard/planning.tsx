import { createFileRoute } from "@tanstack/react-router";
import PlanningPage from "@/pages/dashboard/PlanningPage";

export const Route = createFileRoute("/dashboard/planning")({
  component: PlanningPage,
});
