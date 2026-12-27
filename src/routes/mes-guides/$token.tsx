import { createFileRoute } from "@tanstack/react-router";
import MesGuides from "@/pages/MesGuides";

export const Route = createFileRoute("/mes-guides/$token")({
  component: MesGuides,
});
