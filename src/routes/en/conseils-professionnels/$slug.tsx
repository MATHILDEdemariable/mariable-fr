import { createFileRoute } from "@tanstack/react-router";
import BlogPost from "@/pages/BlogArticle";

export const Route = createFileRoute("/en/conseils-professionnels/$slug")({
  component: BlogPost,
});
