import { createFileRoute } from "@tanstack/react-router";
import AdminPaymentLeads from "@/pages/admin/PaymentLeads";

export const Route = createFileRoute("/admin/payment-leads")({
  component: AdminPaymentLeads,
});
