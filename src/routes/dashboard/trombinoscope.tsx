import { createFileRoute } from "@tanstack/react-router";
import TrombinoscopePage from "@/pages/dashboard/TrombinoscopePage";

export const Route = createFileRoute("/dashboard/trombinoscope")({
  component: TrombinoscopePage,
});
