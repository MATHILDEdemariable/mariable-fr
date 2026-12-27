import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/selection")({
  component: () => <Navigate to="/professionnelsmariable" replace />,
});
