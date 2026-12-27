import { createFileRoute } from "@tanstack/react-router";
import DemoRegistrations from "@/pages/admin/DemoRegistrations";

export const Route = createFileRoute("/admin/demo-registrations")({
  component: DemoRegistrations,
});
