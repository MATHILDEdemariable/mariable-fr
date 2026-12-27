import { createFileRoute } from "@tanstack/react-router";
import VibeWedding from "@/pages/VibeWedding";

export const Route = createFileRoute("/vibewedding")({
  component: VibeWedding,
});
