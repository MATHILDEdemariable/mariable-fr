import { createFileRoute } from "@tanstack/react-router";
import PlanningPublic from "@/pages/PlanningPublic";

export const Route = createFileRoute("/planning-public/$coordinationId")({
  component: PlanningPublic,
});
