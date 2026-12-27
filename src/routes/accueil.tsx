import { createFileRoute } from "@tanstack/react-router";
import LandingCouple from "@/pages/LandingCouple";

export const Route = createFileRoute("/accueil")({
  component: LandingCouple,
});
