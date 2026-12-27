import { createFileRoute } from "@tanstack/react-router";
import DomaineDeBadine from "@/pages/DomaineDeBadine";

export const Route = createFileRoute("/domainedelabadine")({
  component: DomaineDeBadine,
});
