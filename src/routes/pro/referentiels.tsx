import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ProReferentiels from "@/pages/pro/Referentiels";

export const Route = createFileRoute("/pro/referentiels")({
  component: () => (
    <ProtectedRoute>
      <ProReferentiels />
    </ProtectedRoute>
  ),
});
