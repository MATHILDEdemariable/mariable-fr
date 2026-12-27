import { createFileRoute } from "@tanstack/react-router";
import SeatingPlan from "@/pages/SeatingPlan";

export const Route = createFileRoute("/dashboard/seating-plan")({
  component: SeatingPlan,
});
