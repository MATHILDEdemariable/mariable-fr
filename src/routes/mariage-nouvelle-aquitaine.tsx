import { createFileRoute } from "@tanstack/react-router";
import MariageNouvelleAquitaine from "@/pages/MariageNouvelleAquitaine";

export const Route = createFileRoute("/mariage-nouvelle-aquitaine")({
  component: MariageNouvelleAquitaine,
});
