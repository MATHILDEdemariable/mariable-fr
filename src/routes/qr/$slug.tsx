import { createFileRoute } from "@tanstack/react-router";
import QrRedirect from "@/pages/QrRedirect";

export const Route = createFileRoute("/qr/$slug")({
  component: QrRedirect,
});
