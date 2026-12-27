import { createFileRoute } from "@tanstack/react-router";
import ChecklistMariage from "@/pages/ChecklistMariage";

export const Route = createFileRoute("/checklist-mariage")({
  component: ChecklistMariage,
});
