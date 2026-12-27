import { createFileRoute } from "@tanstack/react-router";
import BudgetCalculator from "@/components/dashboard/BudgetCalculator";

export const Route = createFileRoute("/dashboard/budget/calculator")({
  component: BudgetCalculator,
});
