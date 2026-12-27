import { createFileRoute } from "@tanstack/react-router";
import BudgetMariage from "@/pages/BudgetMariage";

export const Route = createFileRoute("/budget-mariage")({
  component: BudgetMariage,
});
