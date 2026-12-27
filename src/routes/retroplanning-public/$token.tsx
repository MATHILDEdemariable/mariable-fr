import { createFileRoute } from "@tanstack/react-router";
import RetroplanningPublic from "@/pages/RetroplanningPublic";

export const Route = createFileRoute("/retroplanning-public/$token")({
  component: RetroplanningPublic,
});
