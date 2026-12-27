import { createFileRoute } from "@tanstack/react-router";
import RSVPTabs from "@/pages/dashboard/RSVPTabs";

export const Route = createFileRoute("/dashboard/rsvp/")({
  component: RSVPTabs,
});
