import { createFileRoute } from "@tanstack/react-router";
import ImmersionMariageAdmin from "@/pages/ImmersionMariageAdmin";

export const Route = createFileRoute("/immersion-mariage/admin")({
  component: ImmersionMariageAdmin,
});
