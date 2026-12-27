import { createFileRoute } from "@tanstack/react-router";
import MonJourMConseils from "@/pages/MonJourMConseils";

export const Route = createFileRoute("/mon-jour-m/conseils")({
  component: MonJourMConseils,
});
