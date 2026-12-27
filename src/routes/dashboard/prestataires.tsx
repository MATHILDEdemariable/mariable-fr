import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/dashboard/prestataires")({
  component: () => <Navigate to="/dashboard/suivi" replace />,
});
