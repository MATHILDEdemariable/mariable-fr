import { createFileRoute } from "@tanstack/react-router";
import OrganiserMonMariage from "@/pages/OrganiserMonMariage";

export const Route = createFileRoute("/organiser-mon-mariage")({
  component: OrganiserMonMariage,
});
