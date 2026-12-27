import { createFileRoute } from "@tanstack/react-router";
import SalonJeuConcours from "@/pages/SalonJeuConcours";

export const Route = createFileRoute("/salon-du-mariage-2025/jeu-concours")({
  component: SalonJeuConcours,
});
