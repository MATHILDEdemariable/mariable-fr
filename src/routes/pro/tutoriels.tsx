import { createFileRoute } from "@tanstack/react-router";
import ProtectedRoute from "@/components/auth/ProtectedRoute";
import ProTutoriels from "@/pages/pro/Tutoriels";

export const Route = createFileRoute("/pro/tutoriels")({
  validateSearch: (search: Record<string, unknown>): { space?: string; mission?: string } => ({
    ...(typeof search["space"] === "string" ? { space: search["space"] } : {}),
    ...(typeof search["mission"] === "string" ? { mission: search["mission"] } : {}),
  }),
  head: () => ({ meta: [
    { title: "Bien démarrer | Mariable Pro" },
    { name: "description", content: "Six missions guidées pour prendre en main votre Espace Pro, votre organisation et le Jour J." },
    { name: "robots", content: "noindex" },
    { property: "og:title", content: "Bien démarrer | Mariable Pro" },
    { property: "og:description", content: "Votre guide de prise en main professionnel Mariable." },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ] }),
  component: () => (
    <ProtectedRoute>
      <ProTutoriels />
    </ProtectedRoute>
  ),
});
