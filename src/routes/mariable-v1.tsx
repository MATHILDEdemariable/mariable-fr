import { createFileRoute } from "@tanstack/react-router";
import Mariable from "@/pages/Mariable";

export const Route = createFileRoute("/mariable-v1")({
  component: Mariable,
});
