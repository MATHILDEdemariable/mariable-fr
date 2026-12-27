import { createFileRoute } from "@tanstack/react-router";
import MariagePaysLoire from "@/pages/MariagePaysLoire";

export const Route = createFileRoute("/mariage-pays-de-la-loire")({
  component: MariagePaysLoire,
});
