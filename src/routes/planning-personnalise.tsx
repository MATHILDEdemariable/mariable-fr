import { createFileRoute } from "@tanstack/react-router";
import PlanningPersonnalise from "@/pages/PlanningPersonnalise";

export const Route = createFileRoute("/planning-personnalise")({
  component: PlanningPersonnalise,
});
