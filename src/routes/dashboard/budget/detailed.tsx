import { createFileRoute } from "@tanstack/react-router";
import DetailedBudget from "@/components/dashboard/DetailedBudget";

export const Route = createFileRoute("/dashboard/budget/detailed")({
  component: DetailedBudget,
});
