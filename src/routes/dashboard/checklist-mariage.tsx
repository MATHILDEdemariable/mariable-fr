import { createFileRoute } from "@tanstack/react-router";
import ChecklistMariagePage from "@/pages/dashboard/ChecklistMariagePage";

export const Route = createFileRoute("/dashboard/checklist-mariage")({
  component: ChecklistMariagePage,
});
