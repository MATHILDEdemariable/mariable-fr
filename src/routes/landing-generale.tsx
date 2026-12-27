import { createFileRoute, redirect } from "@tanstack/react-router";

// Ancienne page retirée : redirection permanente (301) pour conserver le référencement acquis.
export const Route = createFileRoute("/landing-generale")({
  beforeLoad: () => {
    throw redirect({ to: "/", statusCode: 301 });
  },
});
