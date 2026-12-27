import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/dashboard/$")({
  component: () => <div>Page non trouvée</div>,
});
