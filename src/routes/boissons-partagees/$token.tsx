import { createFileRoute } from "@tanstack/react-router";
import DrinksPlanPublic from "@/pages/DrinksPlanPublic";

export const Route = createFileRoute("/boissons-partagees/$token")({
  component: DrinksPlanPublic,
});
