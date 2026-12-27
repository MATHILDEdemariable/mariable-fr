import { createFileRoute } from "@tanstack/react-router";
import MariageHautsFrance from "@/pages/MariageHautsFrance";

export const Route = createFileRoute("/mariage-hauts-de-france")({
  component: MariageHautsFrance,
});
