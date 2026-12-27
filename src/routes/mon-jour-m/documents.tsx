import { createFileRoute } from "@tanstack/react-router";
import MonJourMDocumentsPage from "@/pages/MonJourMDocuments";

export const Route = createFileRoute("/mon-jour-m/documents")({
  component: MonJourMDocumentsPage,
});
