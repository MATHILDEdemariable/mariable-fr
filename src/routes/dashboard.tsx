import { createFileRoute } from "@tanstack/react-router";
import UserDashboard from "@/pages/dashboard/UserDashboard";

// Layout du tableau de bord : vérification de session + DashboardLayout, qui affiche la sous-page via <Outlet />.
export const Route = createFileRoute("/dashboard")({
  component: UserDashboard,
});
