import { createFileRoute } from "@tanstack/react-router";
import ToDoListMariage from "@/pages/ToDoListMariage";

export const Route = createFileRoute("/to-do-list-mariage")({
  component: ToDoListMariage,
});
