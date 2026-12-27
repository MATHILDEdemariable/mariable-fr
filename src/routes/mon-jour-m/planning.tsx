import { createFileRoute } from "@tanstack/react-router";
import MonJourMPlanningPage from "@/pages/MonJourMPlanning";

export const Route = createFileRoute("/mon-jour-m/planning")({
  component: MonJourMPlanningPage,
});
