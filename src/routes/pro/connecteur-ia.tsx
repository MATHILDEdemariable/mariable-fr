import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ProConnecteurIA from "@/pages/pro/ConnecteurIA";

export const Route = createFileRoute("/pro/connecteur-ia")({
  component: () => (
    <ProtectedRoute>
      <ProConnecteurIA />
    </ProtectedRoute>
  ),
});
