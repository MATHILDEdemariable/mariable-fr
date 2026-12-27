import { createFileRoute } from "@tanstack/react-router";
import MariageOccitanie from "@/pages/MariageOccitanie";

export const Route = createFileRoute("/mariage-occitanie")({
  component: MariageOccitanie,
});
