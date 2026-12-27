import { createFileRoute } from "@tanstack/react-router";
import ProfessionnelsMariableDashboard from "@/components/dashboard/ProfessionnelsMariableDashboard";

export const Route = createFileRoute("/dashboard/professionnelsmariable")({
  component: ProfessionnelsMariableDashboard,
});
