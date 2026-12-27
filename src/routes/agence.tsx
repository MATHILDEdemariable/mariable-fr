import { createFileRoute } from "@tanstack/react-router";
import Agence from "@/pages/Agence";

export const Route = createFileRoute("/agence")({
  component: Agence,
});
