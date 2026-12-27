import { createFileRoute, redirect } from "@tanstack/react-router";

// Ancienne page retirée : redirection permanente (301) pour conserver le référencement acquis.
export const Route = createFileRoute("/detail-coordination-jourm")({
  beforeLoad: () => {
    throw redirect({ to: "/coordination-jour-j", statusCode: 301 });
  },
});
