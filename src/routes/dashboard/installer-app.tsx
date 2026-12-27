import { createFileRoute } from "@tanstack/react-router";
import InstallAppPage from "@/pages/dashboard/InstallAppPage";

export const Route = createFileRoute("/dashboard/installer-app")({
  component: InstallAppPage,
});
