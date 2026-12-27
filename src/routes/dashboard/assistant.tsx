import { createFileRoute } from "@tanstack/react-router";
import AssistantPage from "@/pages/dashboard/AssistantPage";

export const Route = createFileRoute("/dashboard/assistant")({
  component: AssistantPage,
});
