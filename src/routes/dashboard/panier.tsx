import { createFileRoute } from "@tanstack/react-router";
import PanierPage from "@/pages/dashboard/PanierPage";

export const Route = createFileRoute("/dashboard/panier")({
  component: PanierPage,
});
