import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ProFicheGuide from "@/pages/pro/FicheGuide";

export const Route = createFileRoute("/pro/fiche-guide")({
  component: () => (
    <ProtectedRoute>
      <ProFicheGuide />
    </ProtectedRoute>
  ),
});
