import { createFileRoute } from "@tanstack/react-router";
import MariageBourgogne from "@/pages/MariageBourgogne";

export const Route = createFileRoute("/mariage-bourgogne-franche-comte")({
  component: MariageBourgogne,
});
