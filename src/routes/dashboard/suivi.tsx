import { createFileRoute } from "@tanstack/react-router";
import VendorTracking from "@/components/dashboard/VendorTracking";

export const Route = createFileRoute("/dashboard/suivi")({
  component: VendorTracking,
});
