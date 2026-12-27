import { createFileRoute } from "@tanstack/react-router";
import SimulateurTempsWeddingPlanner from "@/pages/SimulateurTempsWeddingPlanner";

export const Route = createFileRoute("/simulateur-temps-wedding-planner")({
  component: SimulateurTempsWeddingPlanner,
});
