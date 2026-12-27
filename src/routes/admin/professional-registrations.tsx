import { createFileRoute } from "@tanstack/react-router";
import AdminProfessionalRegistrations from "@/pages/admin/ProfessionalRegistrations";

export const Route = createFileRoute("/admin/professional-registrations")({
  component: AdminProfessionalRegistrations,
});
