import { createFileRoute } from "@tanstack/react-router";
import Budget from "@/pages/services/Budget";

export const Route = createFileRoute("/services/budget")({
  component: Budget,
});
