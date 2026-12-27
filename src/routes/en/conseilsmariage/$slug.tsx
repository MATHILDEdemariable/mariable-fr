import { createFileRoute } from "@tanstack/react-router";
import BlogPost from "@/pages/BlogArticle";

export const Route = createFileRoute("/en/conseilsmariage/$slug")({
  component: BlogPost,
});
