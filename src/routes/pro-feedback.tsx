import { createFileRoute } from "@tanstack/react-router";
import ProFeedback from "@/pages/pro/ProFeedback";

export const Route = createFileRoute("/pro-feedback")({
  component: ProFeedback,
});
