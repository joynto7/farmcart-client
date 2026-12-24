"use client";

import { ShoppingCart } from "lucide-react";
import Link from "next/link";
import { AuthLink } from "@/components/site/auth-link";
import { useUser } from "@/components/site/use-user";
import { useCart } from "@/lib/cart";
import { Logo } from "./nav";

const link = "inline-flex min-h-11 items-center hover:underline";

/** The footer of the home page and the shop pages. */
export function Footer() {
  const { data: user } = useUser();
  return (
    <footer className="mt-auto bg-forest text-white">
      <div className="mx-auto flex w-full max-w-310 flex-wrap items-center justify-between gap-x-10 gap-y-3 px-6 py-6">
        <div>
          <Logo />
          <p className="mt-1 text-xs text-[#D6E5DA]">
            © 2026 FarmCart. Fresh produce directly from farmers.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-7 pr-14">
          <Link href="/products" className={link}>
            Products
          </Link>
          <Link href="/farmers" className={link}>
            Farmers
          </Link>
          {!user && (
            <>
              <AuthLink href="/login" className={link}>
                Log in
              </AuthLink>
              <AuthLink href="/register" className={link}>
                Sign up
              </AuthLink>
            </>
          )}
        </nav>
      </div>
    </footer>
  );
}

/** The round cart button. Farmers and admins do not buy, so they have none. */
export function CartBubble() {
  const { data: user } = useUser();
  const count = useCart((cart) =>
    cart.items.reduce((sum, item) => sum + item.quantity, 0),
  );
  if (user && user.role !== "CUSTOMER") return null;
  return (
    <Link
      href="/dashboard/customer/cart"
      aria-label={`Cart with ${count} items`}
      className="fixed bottom-6 right-5 z-20 flex size-12 items-center justify-center rounded-full bg-forest text-white shadow-lg ring-1 ring-white/30"
    >
      <ShoppingCart className="size-5" aria-hidden />
      {count > 0 && (
        <span className="absolute -right-1 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-xs font-bold leading-none">
          {count}
        </span>
      )}
    </Link>
  );
}
