import { createFileRoute } from "@tanstack/react-router";
import ApresJourJPublic from "@/pages/ApresJourJPublic";

export const Route = createFileRoute("/apres-jour-j-public/$token")({
  component: ApresJourJPublic,
});
