import { createFileRoute } from "@tanstack/react-router";
import AdminReservationsJourM from "@/pages/admin/ReservationsJourM";

export const Route = createFileRoute("/admin/reservations-jour-m")({
  component: AdminReservationsJourM,
});
