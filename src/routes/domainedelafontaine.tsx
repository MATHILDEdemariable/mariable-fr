import { createFileRoute } from "@tanstack/react-router";
import DomaineDeLaFontaine from "@/pages/DomaineDeLaFontaine";

export const Route = createFileRoute("/domainedelafontaine")({
  component: DomaineDeLaFontaine,
});
