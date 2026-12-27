import { createFileRoute } from "@tanstack/react-router";
import Prix from "@/pages/Prix";

export const Route = createFileRoute("/prix")({
  component: Prix,
});
