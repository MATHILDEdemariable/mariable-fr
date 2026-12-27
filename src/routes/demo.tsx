import { createFileRoute } from "@tanstack/react-router";
import DemoVideos from "@/pages/DemoVideos";

export const Route = createFileRoute("/demo")({
  component: DemoVideos,
});
