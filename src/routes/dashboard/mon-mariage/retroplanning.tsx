import { createFileRoute } from "@tanstack/react-router";
import RetroplanningPage from "@/pages/dashboard/RetroplanningPage";

export const Route = createFileRoute("/dashboard/mon-mariage/retroplanning")({
  component: RetroplanningPage,
});
