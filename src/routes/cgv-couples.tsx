import { createFileRoute } from "@tanstack/react-router";
import CGVCouples from "@/pages/CGVCouples";

export const Route = createFileRoute("/cgv-couples")({
  component: CGVCouples,
});
