import { createFileRoute } from "@tanstack/react-router";
import PhotoListPage from "@/pages/dashboard/PhotoListPage";

export const Route = createFileRoute("/dashboard/liste-photos")({
  component: PhotoListPage,
});
