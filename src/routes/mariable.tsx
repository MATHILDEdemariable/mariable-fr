import { createFileRoute } from "@tanstack/react-router";
import Mariable from "@/pages/Mariable";

export const Route = createFileRoute("/mariable")({
  component: Mariable,
});
