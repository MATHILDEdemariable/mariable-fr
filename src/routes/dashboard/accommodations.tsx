import { createFileRoute } from "@tanstack/react-router";
import AccommodationsPage from "@/pages/dashboard/AccommodationsPage";

export const Route = createFileRoute("/dashboard/accommodations")({
  component: AccommodationsPage,
});
