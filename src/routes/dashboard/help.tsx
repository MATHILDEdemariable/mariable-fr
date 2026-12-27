import { createFileRoute } from "@tanstack/react-router";
import HelpPage from "@/pages/dashboard/HelpPage";

export const Route = createFileRoute("/dashboard/help")({
  component: HelpPage,
});
