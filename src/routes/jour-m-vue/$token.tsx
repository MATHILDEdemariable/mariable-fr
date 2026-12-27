import { createFileRoute } from "@tanstack/react-router";
import JourMVue from "@/pages/JourMVue";

export const Route = createFileRoute("/jour-m-vue/$token")({
  component: JourMVue,
});
