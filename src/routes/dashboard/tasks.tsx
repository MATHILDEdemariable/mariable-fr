import { createFileRoute } from "@tanstack/react-router";
import ChecklistPage from "@/pages/dashboard/ChecklistPage";

export const Route = createFileRoute("/dashboard/tasks")({
  component: ChecklistPage,
});
