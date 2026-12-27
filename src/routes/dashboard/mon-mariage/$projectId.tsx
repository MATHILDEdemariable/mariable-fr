import { createFileRoute } from "@tanstack/react-router";
import MonMariageDetail from "@/pages/dashboard/MonMariageDetail";

export const Route = createFileRoute("/dashboard/mon-mariage/$projectId")({
  component: MonMariageDetail,
});
