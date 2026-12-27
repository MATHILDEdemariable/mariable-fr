import { createFileRoute } from "@tanstack/react-router";
import Paiement from "@/pages/Paiement";

export const Route = createFileRoute("/paiement")({
  component: Paiement,
});
