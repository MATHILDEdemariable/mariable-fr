import { createFileRoute } from "@tanstack/react-router";
import GuestAlbumPublic from "@/pages/GuestAlbumPublic";

export const Route = createFileRoute("/album/$token")({
  component: GuestAlbumPublic,
});
