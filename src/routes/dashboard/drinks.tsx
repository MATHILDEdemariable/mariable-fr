import { createFileRoute } from "@tanstack/react-router";
import DrinksCalculatorPage from "@/pages/dashboard/DrinksCalculatorPage";

export const Route = createFileRoute("/dashboard/drinks")({
  component: DrinksCalculatorPage,
});
