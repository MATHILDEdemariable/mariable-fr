import { createFileRoute } from "@tanstack/react-router";
import AccueilProfessionnels from "@/pages/AccueilProfessionnels";

export const Route = createFileRoute("/accueilprofessionnels")({
  component: AccueilProfessionnels,
});
