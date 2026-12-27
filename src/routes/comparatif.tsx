import { createFileRoute } from "@tanstack/react-router";
import Comparatif from "@/pages/Comparatif";

export const Route = createFileRoute("/comparatif")({
  component: Comparatif,
});
