import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { fetchCart } from "@/lib/cart-actions";
import Breadcrumbs from "@/components/Breadcrumbs";
import CartClient from "./CartClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Mon panier | Tchop Auto",
  robots: { index: false, follow: false },
};

export default async function CartPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/login?redirect=/panier");

  const cart = await fetchCart();

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <Breadcrumbs items={[{ label: "Panier" }]} />
      <CartClient initialCart={cart} />
    </div>
  );
}
