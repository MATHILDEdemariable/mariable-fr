import { createFileRoute } from "@tanstack/react-router";
import SitemapHTML from "@/pages/SitemapHTML";

export const Route = createFileRoute("/sitemap")({
  component: SitemapHTML,
});
