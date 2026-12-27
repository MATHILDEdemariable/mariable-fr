import { createFileRoute } from "@tanstack/react-router";
import EnvoiDevis from "@/pages/EnvoiDevis";

export const Route = createFileRoute("/envoidevis")({
  component: EnvoiDevis,
});
