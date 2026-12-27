import { createFileRoute } from "@tanstack/react-router";
import LandingGenerale from "@/pages/LandingGenerale";

export const Route = createFileRoute("/landing-generale")({
  component: LandingGenerale,
});
