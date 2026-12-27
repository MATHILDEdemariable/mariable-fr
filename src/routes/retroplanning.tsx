import { createFileRoute } from "@tanstack/react-router";
import WeddingRetroplanning from "@/pages/WeddingRetroplanning";

export const Route = createFileRoute("/retroplanning")({
  component: WeddingRetroplanning,
});
