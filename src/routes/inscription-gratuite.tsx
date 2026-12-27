import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/inscription-gratuite")({
  component: () => <Navigate to="/register-gratuit" replace />,
});
