import { createFileRoute } from "@tanstack/react-router";
import UserProfile from "@/components/dashboard/UserProfile";

export const Route = createFileRoute("/dashboard/settings")({
  component: UserProfile,
});
