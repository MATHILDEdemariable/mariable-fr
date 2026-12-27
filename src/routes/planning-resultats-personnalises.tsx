import { createFileRoute } from "@tanstack/react-router";
import PlanningResultatsPersonnalises from "@/pages/PlanningResultatsPersonnalises";

export const Route = createFileRoute("/planning-resultats-personnalises")({
  component: PlanningResultatsPersonnalises,
});
