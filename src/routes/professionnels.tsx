import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/professionnels")({
  component: () => <Navigate to="/pro-solutions" replace />,
});
