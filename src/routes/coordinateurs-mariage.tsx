import { createFileRoute } from "@tanstack/react-router";
import CoordinateursMarriage from "@/pages/CoordinateursMarriage";

export const Route = createFileRoute("/coordinateurs-mariage")({
  component: CoordinateursMarriage,
});
