import { createFileRoute } from "@tanstack/react-router";
import EmailConfirmation from "@/pages/auth/EmailConfirmation";

export const Route = createFileRoute("/email-confirmation")({
  component: EmailConfirmation,
});
