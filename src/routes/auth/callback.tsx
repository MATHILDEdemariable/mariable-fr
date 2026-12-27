import { createFileRoute } from "@tanstack/react-router";
import Callback from "@/pages/auth/Callback";

export const Route = createFileRoute("/auth/callback")({
  component: Callback,
});
