import { createFileRoute } from "@tanstack/react-router";
import WeddingAcademy from "@/pages/WeddingAcademy";

export const Route = createFileRoute("/weddingacademy")({
  component: WeddingAcademy,
});
