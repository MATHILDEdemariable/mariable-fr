import { createFileRoute } from "@tanstack/react-router";
import Approche from "@/pages/about/Approche";

export const Route = createFileRoute("/about/approche")({
  component: Approche,
});
