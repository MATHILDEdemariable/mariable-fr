import { createFileRoute } from "@tanstack/react-router";
import ExempleSite from "@/pages/ExempleSite";

export const Route = createFileRoute("/exemplesite")({
  component: ExempleSite,
});
