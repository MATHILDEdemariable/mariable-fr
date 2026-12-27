import { createFileRoute } from "@tanstack/react-router";
import GuidesShop from "@/pages/GuidesShop";

export const Route = createFileRoute("/guides")({
  component: GuidesShop,
});
