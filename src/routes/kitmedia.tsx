import { createFileRoute } from "@tanstack/react-router";
import MediaKit from "@/pages/MediaKit";

export const Route = createFileRoute("/kitmedia")({
  component: MediaKit,
});
