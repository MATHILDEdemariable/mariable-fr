import { createFileRoute } from "@tanstack/react-router";
import ReservationJourM from "@/pages/ReservationJourM";

export const Route = createFileRoute("/reservation-jour-m")({
  component: ReservationJourM,
});
