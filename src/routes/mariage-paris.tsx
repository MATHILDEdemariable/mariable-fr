import { createFileRoute } from "@tanstack/react-router";
import MariageParis from "@/pages/MariageParis";

export const Route = createFileRoute("/mariage-paris")({
  component: MariageParis,
});
