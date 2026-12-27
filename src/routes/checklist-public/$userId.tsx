import { createFileRoute } from "@tanstack/react-router";
import ChecklistPublic from "@/pages/ChecklistPublic";

export const Route = createFileRoute("/checklist-public/$userId")({
  component: ChecklistPublic,
});
