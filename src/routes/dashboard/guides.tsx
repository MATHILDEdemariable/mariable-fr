import { createFileRoute } from "@tanstack/react-router";
import GuidesPage from "@/pages/dashboard/GuidesPage";

export const Route = createFileRoute("/dashboard/guides")({
  component: GuidesPage,
});
