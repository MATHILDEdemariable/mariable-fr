import { createFileRoute } from "@tanstack/react-router";
import GuideDebutant from "@/pages/GuideDebutant";

export const Route = createFileRoute("/guide-debutant")({
  component: GuideDebutant,
});
