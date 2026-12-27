import { createFileRoute } from "@tanstack/react-router";
import CGV from "@/pages/CGV";

export const Route = createFileRoute("/cgv")({
  component: CGV,
});
