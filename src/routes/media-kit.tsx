import { createFileRoute } from "@tanstack/react-router";
import MediaKit from "@/pages/MediaKit";

export const Route = createFileRoute("/media-kit")({
  component: MediaKit,
});
