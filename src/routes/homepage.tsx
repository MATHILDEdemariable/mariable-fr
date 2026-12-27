import { createFileRoute } from "@tanstack/react-router";
import HomepageRefonte from "@/pages/HomepageRefonte";

export const Route = createFileRoute("/homepage")({
  component: HomepageRefonte,
});
