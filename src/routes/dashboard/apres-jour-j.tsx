import { createFileRoute } from "@tanstack/react-router";
import ApresJourJPage from "@/pages/dashboard/ApresJourJPage";

export const Route = createFileRoute("/dashboard/apres-jour-j")({
  component: ApresJourJPage,
});
