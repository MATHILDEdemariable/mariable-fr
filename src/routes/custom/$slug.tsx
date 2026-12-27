import { createFileRoute } from "@tanstack/react-router";
import CustomPage from "@/pages/CustomPage";

export const Route = createFileRoute("/custom/$slug")({
  component: CustomPage,
});
