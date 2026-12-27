import { createFileRoute } from "@tanstack/react-router";
import TraiteurPage from "@/pages/dashboard/TraiteurPage";

export const Route = createFileRoute("/dashboard/traiteur")({
  component: TraiteurPage,
});
