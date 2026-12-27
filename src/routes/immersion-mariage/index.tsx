import { createFileRoute } from "@tanstack/react-router";
import ImmersionMariage from "@/pages/ImmersionMariage";

export const Route = createFileRoute("/immersion-mariage/")({
  component: ImmersionMariage,
});
