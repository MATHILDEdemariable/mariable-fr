import { createFileRoute } from "@tanstack/react-router";
import CustomPages from "@/pages/admin/CustomPages";

export const Route = createFileRoute("/admin/custom-pages")({
  component: CustomPages,
});
