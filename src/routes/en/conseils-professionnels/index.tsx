import { createFileRoute } from "@tanstack/react-router";
import Blog from "@/pages/Blog";

export const Route = createFileRoute("/en/conseils-professionnels/")({
  component: () => <Blog audience="pro" englishList />,
});
