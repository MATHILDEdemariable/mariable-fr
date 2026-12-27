import { createFileRoute } from "@tanstack/react-router";
import CoordinationPage from "@/pages/dashboard/CoordinationPage";

export const Route = createFileRoute("/dashboard/coordination")({
  component: CoordinationPage,
});
