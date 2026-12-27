import { createFileRoute } from "@tanstack/react-router";
import ProjectDocuments from "@/components/project-management/ProjectDocuments";

export const Route = createFileRoute("/dashboard/project-management/documents")({
  component: ProjectDocuments,
});
