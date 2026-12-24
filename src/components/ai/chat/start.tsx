"use client";

import { useQuery } from "@tanstack/react-query";
import { Sprout } from "lucide-react";
import Link from "next/link";
import { AuthLink } from "@/components/site/auth-link";
import { ProductImage } from "@/components/site/product-image";
import { useUser } from "@/components/site/use-user";
import { useAiCompany } from "@/lib/ai";
import { api } from "@/lib/api";
import type { OrderList } from "@/lib/orders";
import { type ProductList, taka } from "@/lib/types";
import { gold, outline } from "./look";

const asks = [
  "আজকের সবজি",
  "Vegetables under ৳500",
  "Fruit for children",
  "Where can I get honey?",
  "Farms near me",
];

const waiting = {
  PENDING: "Your order is not paid yet.",
  PAID: "Your order is paid. The farm has not approved it yet.",
  APPROVED: "The farm approved your order.",
} as const;

/** The newest order, while it is still on its way. */
function LatestOrder({ onSend }: { onSend: (text: string) => void }) {
  const { data: user } = useUser();
  // Keyed by the person, so it never shows the last person's order.
  const order = useQuery({
    queryKey: ["orders", "latest", user?.id],
    queryFn: () => api<OrderList>("/orders?page=1&limit=1"),
    enabled: !!user,
  }).data?.orders[0];
  if (!order || order.status === "COMPLETED" || order.status === "CANCELLED")
    return null;
  return (
    <button
      type="button"
      onClick={() => onSend("Where is my order?")}
      className="flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-forest px-4 py-2 text-left text-sm text-white"
    >
      <span>
        {waiting[order.status]} <strong>{order.farmer.name}</strong>
      </span>
      <strong className="shrink-0 text-white underline">Track</strong>
    </button>
  );
}

function NewProducts() {
  const products = useQuery({
    queryKey: ["ai-new-products"],
    queryFn: () => api<ProductList>("/products?limit=8"),
  }).data?.products;
  if (!products?.length) return null;
  return (
    <section aria-label="New on FarmCart" className="flex flex-col gap-2">
      <h2 className="text-sm font-bold">New on FarmCart</h2>
      <ul className="flex gap-2 overflow-x-auto pb-1">
        {products.map((product) => (
          <li key={product.id} className="shrink-0">
            <Link
              href={`/products/${product.id}`}
              className="block w-28 overflow-hidden rounded-2xl border bg-card"
            >
              <ProductImage
                src={product.imageUrl}
                alt=""
                className="h-19 w-full"
              />
              <span className="block px-2 py-1.5 leading-snug">
                <span className="block truncate text-xs font-bold">
                  {product.name}
                </span>
                <strong className="text-xs">{taka(product.price)}</strong>{" "}
                <span className="text-xs text-muted-foreground">
                  {product.packSize}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

export function Start({
  name,
  composer,
  onSend,
  onActions,
}: {
  /** The customer's name, or null for a visitor. */
  name: string | null;
  composer: React.ReactNode;
  onSend: (text: string) => void;
  onActions: () => void;
}) {
  const company = useAiCompany();
  return (
    <div className="min-h-0 flex-1 overflow-y-auto">
      <div className="mx-auto flex max-w-170 flex-col gap-4 px-3.5 pb-6 pt-8">
        <div className="flex flex-col items-center gap-1.5 text-center">
          <span
            aria-hidden="true"
            className="flex size-11 items-center justify-center rounded-[50%_50%_50%_8px] bg-forest text-white"
          >
            <Sprout className="size-6" />
          </span>
          <h1 className="text-2xl font-bold leading-snug text-primary">
            আজ কী রান্না হবে?
          </h1>
          <p className="text-sm text-muted-foreground">
            What are you cooking today{name ? `, ${name.split(" ")[0]}` : ""}?
          </p>
        </div>
        {name ? (
          <>
            {composer}
            <div className="flex flex-wrap justify-center gap-2">
              {asks.map((ask) => (
                <button
                  key={ask}
                  type="button"
                  className={outline}
                  onClick={() => onSend(ask)}
                >
                  {ask}
                </button>
              ))}
              <button type="button" className={outline} onClick={onActions}>
                All actions
              </button>
            </div>
            <LatestOrder onSend={onSend} />
            <p className="text-center text-xs leading-relaxed text-muted-foreground">
              What you type, and details of your orders, are sent to {company}.
              Your phone and address are not.
            </p>
          </>
        ) : (
          <div className="flex justify-center gap-2">
            <AuthLink href="/login" className={gold}>
              Log in to ask
            </AuthLink>
            <AuthLink href="/register" className={outline}>
              Sign up
            </AuthLink>
          </div>
        )}
        <NewProducts />
      </div>
    </div>
  );
}
