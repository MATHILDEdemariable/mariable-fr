import { createFileRoute } from "@tanstack/react-router";
import DemoPro from "@/pages/DemoPro";

export const Route = createFileRoute("/demo-pro")({
  component: DemoPro,
});
