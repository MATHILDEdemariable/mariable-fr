import { createFileRoute } from "@tanstack/react-router";
import MonMariage from "@/pages/dashboard/MonMariage";

export const Route = createFileRoute("/dashboard/mon-mariage/")({
  component: MonMariage,
});
