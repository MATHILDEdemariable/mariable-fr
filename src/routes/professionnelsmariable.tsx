import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ProfessionnelsMariable from "@/pages/ProfessionnelsMariable";

export const Route = createFileRoute("/professionnelsmariable")({
  component: () => (
    <ProtectedRoute>
      <ProfessionnelsMariable />
    </ProtectedRoute>
  ),
});
