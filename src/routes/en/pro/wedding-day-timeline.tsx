import { createFileRoute } from "@tanstack/react-router";
import ProFeuilleRouteJourJ from "@/pages/ProFeuilleRouteJourJ";

export const Route = createFileRoute("/en/pro/wedding-day-timeline")({
  component: () => <ProFeuilleRouteJourJ englishPage />,
});
