import { createFileRoute } from "@tanstack/react-router";
import { Navigate } from "@/lib/router-compat";

export const Route = createFileRoute("/mon-jour-m/photos")({
  component: () => <Navigate to="/dashboard/liste-photos" replace />,
});
