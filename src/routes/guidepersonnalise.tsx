import { createFileRoute } from "@tanstack/react-router";
import NewsletterEmbed from "@/pages/NewsletterEmbed";

export const Route = createFileRoute("/guidepersonnalise")({
  component: NewsletterEmbed,
});
