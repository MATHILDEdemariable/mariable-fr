import { createFileRoute } from "@tanstack/react-router";
import CeremoniePage from "@/pages/dashboard/CeremoniePage";

export const Route = createFileRoute("/dashboard/ceremonie")({
  component: CeremoniePage,
});
