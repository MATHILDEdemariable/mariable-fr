import { createFileRoute } from "@tanstack/react-router";
import MonJourMEquipePage from "@/pages/MonJourMEquipe";

export const Route = createFileRoute("/mon-jour-m/equipe")({
  component: MonJourMEquipePage,
});
