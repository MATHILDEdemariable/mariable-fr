import { createFileRoute } from "@tanstack/react-router";
import MairieCivilPublic from "@/pages/MairieCivilPublic";

export const Route = createFileRoute("/mariage-civil")({
  component: MairieCivilPublic,
});
