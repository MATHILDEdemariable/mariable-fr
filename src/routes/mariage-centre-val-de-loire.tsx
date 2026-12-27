import { createFileRoute } from "@tanstack/react-router";
import MariageCentreValLoire from "@/pages/MariageCentreValLoire";

export const Route = createFileRoute("/mariage-centre-val-de-loire")({
  component: MariageCentreValLoire,
});
