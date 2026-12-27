import { createFileRoute } from "@tanstack/react-router";
import FAQ from "@/pages/contact/FAQ";

export const Route = createFileRoute("/contact/faq")({
  component: FAQ,
});
