import { createFileRoute } from "@tanstack/react-router";
import AvantJourJPage from "@/pages/dashboard/AvantJourJPage";

export const Route = createFileRoute("/dashboard/avant-jour-j")({
  component: AvantJourJPage,
});
