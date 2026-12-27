import { createFileRoute } from "@tanstack/react-router";
import MoteurRecherche from "@/pages/MoteurRecherche";

export const Route = createFileRoute("/mariage/$region")({
  component: MoteurRecherche,
});
