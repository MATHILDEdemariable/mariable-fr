import { createFileRoute } from "@tanstack/react-router";
import RSVPResponses from "@/pages/dashboard/RSVPResponses";

export const Route = createFileRoute("/dashboard/rsvp/$eventId/responses")({
  component: RSVPResponses,
});
