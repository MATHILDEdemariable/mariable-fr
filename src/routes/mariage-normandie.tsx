import { createFileRoute } from "@tanstack/react-router";
import MariageNormandie from "@/pages/MariageNormandie";

export const Route = createFileRoute("/mariage-normandie")({
  component: MariageNormandie,
});
