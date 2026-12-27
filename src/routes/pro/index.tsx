import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import MesMariages from "@/pages/pro/MesMariages";

export const Route = createFileRoute("/pro/")({
  component: () => (
    <ProtectedRoute>
      <MesMariages />
    </ProtectedRoute>
  ),
});
