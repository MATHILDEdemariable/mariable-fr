import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ProAbonnement from "@/pages/pro/Abonnement";

export const Route = createFileRoute("/pro/abonnement")({
  component: () => (
    <ProtectedRoute>
      <ProAbonnement />
    </ProtectedRoute>
  ),
});
