import { createFileRoute } from "@tanstack/react-router";
import MesGuidesPending from "@/pages/MesGuidesPending";

export const Route = createFileRoute("/mes-guides/pending")({
  component: MesGuidesPending,
});
