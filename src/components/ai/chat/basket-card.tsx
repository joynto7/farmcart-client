"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { ProductImage } from "@/components/site/product-image";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import type { Basket } from "@/lib/ai";
import { useCart } from "@/lib/cart";
import { withQuantity } from "@/lib/chat";
import { taka } from "@/lib/types";
import { gold, panel } from "./look";

const step =
  "inline-flex size-11 items-center justify-center disabled:opacity-40";
const dot =
  "flex size-7 items-center justify-center rounded-full border text-lg font-bold leading-none text-primary";

export function BasketCard({
  basket,
  budget,
  locked,
  onChange,
  onOrder,
}: {
  basket: Basket;
  budget: number | null;
  /** True once an order was placed from it. */
  locked: boolean;
  onChange: (basket: Basket) => void;
  onOrder: () => void;
}) {
  const [replacing, setReplacing] = useState(false);
  const router = useRouter();

  function add(replace: boolean) {
    useCart.getState().addBasket(basket.items, replace);
    toast.success(`Added ${basket.farmer.name}'s basket to your cart`, {
      action: {
        label: "View cart",
        // Not a full page load, which would clear the chat.
        onClick: () => router.push("/dashboard/customer/cart"),
      },
    });
  }
  function choose() {
    const first = useCart.getState().items[0];
    if (first && first.farmerId !== basket.farmer.id) setReplacing(true);
    else add(false);
  }

  const gap = budget === null ? 0 : Math.abs(budget - basket.total);

  return (
    <section aria-label={`Basket from ${basket.farmer.name}`} className={panel}>
      <div className="flex items-center justify-between gap-2 px-3 text-sm">
        <Link
          href={`/farmers/${basket.farmer.id}`}
          className="inline-flex min-h-11 items-center font-bold"
        >
          {basket.farmer.name}
        </Link>
        {basket.distanceKm !== null && (
          <span className="text-xs text-muted-foreground">
            {basket.distanceKm} km away
          </span>
        )}
      </div>
      <ul>
        {basket.items.map(({ product, quantity }) => (
          <li
            key={product.id}
            className="flex items-center gap-2.5 border-t py-1.5 pl-2.5 pr-1"
          >
            <ProductImage
              src={product.imageUrl}
              alt=""
              className="size-11 shrink-0 rounded-2xl"
            />
            <span className="flex min-w-0 flex-1 flex-col leading-snug">
              <span className="truncate text-sm font-bold">{product.name}</span>
              <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <span className="rounded-[3px_8px_8px_8px] bg-sand px-1.5 text-xs font-bold text-amber-ink">
                  {taka(product.price * quantity)}
                </span>
                {product.packSize}
              </span>
            </span>
            <span className="flex shrink-0 items-center text-sm font-bold">
              <button
                type="button"
                aria-label={`Less ${product.name}`}
                className={step}
                disabled={locked || quantity <= 1}
                onClick={() =>
                  onChange(
                    withQuantity(basket, product.id, quantity - 1, budget),
                  )
                }
              >
                <span className={dot}>−</span>
              </button>
              <output className="min-w-4 text-center">{quantity}</output>
              <button
                type="button"
                aria-label={`More ${product.name}`}
                className={step}
                disabled={locked || quantity >= Math.min(product.stock, 100)}
                onClick={() =>
                  onChange(
                    withQuantity(basket, product.id, quantity + 1, budget),
                  )
                }
              >
                <span className={dot}>+</span>
              </button>
            </span>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center justify-between gap-2 bg-forest py-2 pl-3 pr-2 text-white">
        <span className="flex flex-col leading-tight">
          <strong className="text-lg">{taka(basket.total)}</strong>
          {budget !== null && (
            <span className="text-xs">
              {taka(gap)} {basket.overBudget ? "over" : "under"} budget
            </span>
          )}
        </span>
        <span className="flex gap-1.5">
          {!locked && (
            <button
              type="button"
              className="min-h-11 whitespace-nowrap rounded-full border border-white/40 px-3 text-sm font-semibold"
              onClick={onOrder}
            >
              Order this
            </button>
          )}
          <button type="button" className={gold} onClick={choose}>
            Add to cart
          </button>
        </span>
      </div>

      <AlertDialog open={replacing} onOpenChange={setReplacing}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Start a new cart?</AlertDialogTitle>
            <AlertDialogDescription>
              Your cart has products from another farmer. One order can only
              hold products from one farmer.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep my cart</AlertDialogCancel>
            <AlertDialogAction onClick={() => add(true)}>
              Start new cart
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
