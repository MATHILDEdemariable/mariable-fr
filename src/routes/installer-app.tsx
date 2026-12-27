import { createFileRoute } from "@tanstack/react-router";
import InstallAppPublic from "@/pages/InstallAppPublic";

export const Route = createFileRoute("/installer-app")({
  component: InstallAppPublic,
});
