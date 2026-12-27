import { createFileRoute } from "@tanstack/react-router";
import PropositionPage from "@/pages/PropositionPage";

export const Route = createFileRoute("/proposition/$slug")({
  component: PropositionPage,
});
