import { createFileRoute } from "@tanstack/react-router";
import CoordinatorsPage from "@/pages/dashboard/CoordinatorsPage";

export const Route = createFileRoute("/dashboard/coordinateurs")({
  component: CoordinatorsPage,
});
