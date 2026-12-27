import { createFileRoute } from "@tanstack/react-router";
import MariableAmbassadeur from "@/pages/MariableAmbassadeur";

export const Route = createFileRoute("/mariable.ambassadeur")({
  component: MariableAmbassadeur,
});
