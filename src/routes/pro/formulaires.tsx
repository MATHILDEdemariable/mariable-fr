import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ProFormulairesClients from "@/pages/pro/FormulairesClients";

export const Route = createFileRoute("/pro/formulaires")({
  component: () => (
    <ProtectedRoute>
      <ProFormulairesClients />
    </ProtectedRoute>
  ),
});
