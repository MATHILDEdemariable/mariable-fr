import { createFileRoute } from "@tanstack/react-router";
import ProDeck from "@/pages/ProDeck";

export const Route = createFileRoute("/pro-deck")({
  component: ProDeck,
});
