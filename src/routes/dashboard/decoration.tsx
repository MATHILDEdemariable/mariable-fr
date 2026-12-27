import { createFileRoute } from "@tanstack/react-router";
import DecorationPage from "@/pages/dashboard/DecorationPage";

export const Route = createFileRoute("/dashboard/decoration")({
  component: DecorationPage,
});
