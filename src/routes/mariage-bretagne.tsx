import { createFileRoute } from "@tanstack/react-router";
import MariageBretagne from "@/pages/MariageBretagne";

export const Route = createFileRoute("/mariage-bretagne")({
  component: MariageBretagne,
});
