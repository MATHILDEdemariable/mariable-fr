import { createFileRoute } from "@tanstack/react-router";
import AvantJourJPublic from "@/pages/AvantJourJPublic";

export const Route = createFileRoute("/avant-jour-j-public/$token")({
  component: AvantJourJPublic,
});
