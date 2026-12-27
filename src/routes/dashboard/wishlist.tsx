import { createFileRoute } from "@tanstack/react-router";
import WishlistPage from "@/pages/dashboard/WishlistPage";

export const Route = createFileRoute("/dashboard/wishlist")({
  component: WishlistPage,
});
