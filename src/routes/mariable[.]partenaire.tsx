import { createFileRoute } from "@tanstack/react-router";
import MariablePartenaire from "@/pages/MariablePartenaire";

export const Route = createFileRoute("/mariable.partenaire")({
  component: MariablePartenaire,
});
