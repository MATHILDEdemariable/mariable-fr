import { createFileRoute } from "@tanstack/react-router";
import QRCodeGeneratorPage from "@/pages/dashboard/QRCodeGenerator";

export const Route = createFileRoute("/dashboard/qr-code")({
  component: QRCodeGeneratorPage,
});
