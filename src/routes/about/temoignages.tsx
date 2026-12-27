import { createFileRoute } from "@tanstack/react-router";
import Temoignages from "@/pages/about/Temoignages";

export const Route = createFileRoute("/about/temoignages")({
  component: Temoignages,
});
