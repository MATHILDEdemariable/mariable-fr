import { createFileRoute } from "@tanstack/react-router";
import BudgetPage from "@/pages/dashboard/BudgetPage";

export const Route = createFileRoute("/dashboard/budget/")({
  component: BudgetPage,
});
