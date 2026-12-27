import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/auth/email-confirmation")({
  component: () => <Navigate to="/email-confirmation" replace />,
});
