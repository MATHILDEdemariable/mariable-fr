import { createFileRoute } from "@tanstack/react-router";
import CeremoniePublic from "@/pages/CeremoniePublic";

export const Route = createFileRoute("/ceremonie-laique")({
  component: CeremoniePublic,
});
