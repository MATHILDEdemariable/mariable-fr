import { createFileRoute } from "@tanstack/react-router";
import DocumentsPage from "@/pages/dashboard/DocumentsPage";

export const Route = createFileRoute("/dashboard/documents")({
  component: DocumentsPage,
});
