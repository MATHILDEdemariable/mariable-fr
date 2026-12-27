import { createFileRoute } from "@tanstack/react-router";
import RSVPPublicForm from "@/pages/rsvp/RSVPPublicForm";

export const Route = createFileRoute("/rsvp/$slug")({
  component: RSVPPublicForm,
});
