import { createFileRoute } from "@tanstack/react-router";
import FeaturesInteractive from "@/pages/FeaturesInteractive";

export const Route = createFileRoute("/fonctionnalites")({
  component: FeaturesInteractive,
});
