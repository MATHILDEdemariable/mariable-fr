import { createFileRoute } from "@tanstack/react-router";
import AlbumPage from "@/pages/dashboard/AlbumPage";

export const Route = createFileRoute("/dashboard/album")({
  component: AlbumPage,
});
