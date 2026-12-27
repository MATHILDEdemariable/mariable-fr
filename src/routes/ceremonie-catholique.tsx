import { createFileRoute } from "@tanstack/react-router";
import CeremonieCatholiquePublic from "@/pages/CeremonieCatholiquePublic";

export const Route = createFileRoute("/ceremonie-catholique")({
  component: CeremonieCatholiquePublic,
});
