import { createFileRoute } from "@tanstack/react-router";
import Prestataires from "@/pages/services/Prestataires";

export const Route = createFileRoute("/prestataires/")({
  component: Prestataires,
});
