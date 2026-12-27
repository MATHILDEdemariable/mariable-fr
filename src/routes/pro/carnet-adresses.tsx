import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import CarnetAdresses from "@/pages/pro/CarnetAdresses";

export const Route = createFileRoute("/pro/carnet-adresses")({
  component: () => (
    <ProtectedRoute>
      <CarnetAdresses />
    </ProtectedRoute>
  ),
});
