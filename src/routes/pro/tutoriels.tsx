import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ProTutoriels from "@/pages/pro/Tutoriels";

export const Route = createFileRoute("/pro/tutoriels")({
  component: () => (
    <ProtectedRoute>
      <ProTutoriels />
    </ProtectedRoute>
  ),
});
