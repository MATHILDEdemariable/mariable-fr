import { createFileRoute } from "@tanstack/react-router";
import ListePreparatifMariage from "@/pages/ListePreparatifMariage";

export const Route = createFileRoute("/liste-preparatif-mariage")({
  component: ListePreparatifMariage,
});
