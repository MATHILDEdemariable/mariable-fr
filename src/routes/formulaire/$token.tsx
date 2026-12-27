import { createFileRoute } from "@tanstack/react-router";
import FormulaireClientPublic from "@/pages/FormulaireClientPublic";

export const Route = createFileRoute("/formulaire/$token")({
  component: FormulaireClientPublic,
});
