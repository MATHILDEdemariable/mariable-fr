import { createFileRoute } from "@tanstack/react-router";
import LogicielWeddingPlanner from "@/pages/LogicielWeddingPlanner";

export const Route = createFileRoute("/en/pro-solutions")({
  component: () => <LogicielWeddingPlanner englishPage />,
});
