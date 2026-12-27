import { createFileRoute } from "@tanstack/react-router";
import Prestataire from "@/pages/prestataire/slug";

export const Route = createFileRoute("/prestataire/$slug")({
  component: Prestataire,
});
