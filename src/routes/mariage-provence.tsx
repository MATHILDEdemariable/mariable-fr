import { createFileRoute } from "@tanstack/react-router";
import MariageProvence from "@/pages/MariageProvence";

export const Route = createFileRoute("/mariage-provence")({
  component: MariageProvence,
});
