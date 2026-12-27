import { createFileRoute } from "@tanstack/react-router";
import MusiquePage from "@/pages/dashboard/MusiquePage";

export const Route = createFileRoute("/dashboard/musique")({
  component: MusiquePage,
});
