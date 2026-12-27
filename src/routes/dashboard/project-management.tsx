import { createFileRoute } from "@tanstack/react-router";
import ProjectManagement from "@/components/project-management/ProjectManagement";

// Layout « Mission Mariage » : ProjectLayout affiche l'onglet actif via <Outlet />.
export const Route = createFileRoute("/dashboard/project-management")({
  component: ProjectManagement,
});
