import { createFileRoute } from "@tanstack/react-router";
import MairieCivilPage from "@/pages/dashboard/MairieCivilPage";

export const Route = createFileRoute("/dashboard/mairie-civil")({
  component: MairieCivilPage,
});
