"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  useIsMutating,
  useMutation,
  useQueries,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { DeliveryFields } from "@/components/customer/delivery-fields";
import { profileQuery } from "@/lib/account";
import type { Basket } from "@/lib/ai";
import { api, statusOf } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { orderMayExist, refreshBasket } from "@/lib/chat";
import { useChat } from "@/lib/chat-store";
import { type Delivery, deliverySchema } from "@/lib/delivery";
import { type Product, taka } from "@/lib/types";
import { gold, outline, panel } from "./look";

/**
 * Checking a basket before it becomes an order. The phone and address come from
 * the profile straight to this card, so the AI never sees them.
 */
export function CheckoutCard({
  basket,
  budget,
  entryId,
  index,
  userId,
}: {
  basket: Basket;
  budget: number | null;
  entryId: string;
  index: number;
  userId: string;
}) {
  const queryClient = useQueryClient();
  const profile = useQuery(profileQuery(userId));
  const saved = {
    phone: profile.data?.phone ?? "",
    address: profile.data?.address ?? "",
  };
  const ready = deliverySchema.safeParse(saved).success;
  const [changing, setChanging] = useState(false);
  const card = useRef<HTMLFormElement>(null);
  // "Order this" may open it higher up than the customer is looking.
  useEffect(() => {
    if (!profile.isPending) card.current?.scrollIntoView({ block: "nearest" });
  }, [profile.isPending]);
  const { register, handleSubmit, formState } = useForm<Delivery>({
    resolver: zodResolver(deliverySchema),
    values: saved,
    resetOptions: { keepDirtyValues: true },
  });

  // The basket was priced when the AI answered. Ask again before ordering.
  const latest = useQueries({
    queries: basket.items.map(({ product }) => ({
      queryKey: ["product", product.id],
      queryFn: () =>
        api<{ product: Product }>(`/products/${product.id}`).then(
          (data) => data.product,
        ),
      staleTime: 0,
      retry: false,
    })),
  });
  const checking = latest.some((query) => query.isFetching);
  const found = latest.flatMap((query) => (query.data ? [query.data] : []));
  const fresh = refreshBasket(basket, found, budget);
  const [priceChanged, setPriceChanged] = useState(false);
  useEffect(() => {
    if (checking || fresh === basket) return;
    if (fresh.total !== basket.total) setPriceChanged(true);
    useChat.getState().replaceBasket(entryId, index, fresh);
  }, [checking, fresh, basket, entryId, index]);

  const key = ["place-order", entryId, index];
  // Also true if the card was closed and opened again while still sending.
  const sending = useIsMutating({ mutationKey: key }) > 0;
  const place = useMutation({
    mutationKey: key,
    mutationFn: (delivery: Delivery) =>
      api<{ order: { id: string; totalAmount: number } }>("/orders", {
        ...delivery,
        items: basket.items.map(({ product, quantity }) => ({
          productId: product.id,
          quantity,
        })),
      }),
    onSuccess: ({ order }) => {
      if (order.totalAmount !== basket.total)
        toast.info(
          `The price changed: this order is ${taka(order.totalAmount)}.`,
        );
      useChat.getState().setPlaced(entryId, index, order.id);
      // These are ordered now, so they should not wait in the cart as well.
      for (const { product } of basket.items)
        useCart.getState().remove(product.id);
      for (const name of ["orders", "stats"])
        queryClient.invalidateQueries({ queryKey: [name] });
    },
    onError: (error) => {
      if (orderMayExist(statusOf(error)))
        queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });

  if (profile.isPending)
    return <p className={`${panel} px-3 py-3 text-sm`}>Loading…</p>;

  const editing = changing || !ready;
  const count = basket.items.length;

  return (
    <form
      ref={card}
      noValidate
      aria-label="Check your order"
      className={panel}
      onSubmit={handleSubmit((values) => {
        if (!sending && !checking) place.mutate(values);
      })}
    >
      <p className="border-b px-3 py-2 text-sm font-bold">Check your order</p>
      {editing ? (
        <div className="flex flex-col gap-3 px-3 pt-3">
          <DeliveryFields register={register} errors={formState.errors} />
        </div>
      ) : (
        <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1 px-3 pt-2 text-sm">
          <dt>Phone</dt>
          <dd className="text-right">{saved.phone}</dd>
          <dt>Address</dt>
          <dd className="wrap-break-word text-right">{saved.address}</dd>
        </dl>
      )}
      <dl className="grid grid-cols-[1fr_auto] gap-x-3 gap-y-1 px-3 pt-2 text-sm">
        <dt>
          {count} {count === 1 ? "item" : "items"}, {basket.farmer.name}
        </dt>
        <dd>{taka(basket.total)}</dd>
        <dt className="font-bold">To pay</dt>
        <dd className="font-bold">{taka(basket.total)}</dd>
      </dl>
      {priceChanged && (
        <output className="block px-3 pt-2 text-xs font-semibold">
          The price changed. This is today's total.
        </output>
      )}
      {place.isError && (
        <p role="alert" className="px-3 pt-2 text-xs text-destructive">
          {orderMayExist(statusOf(place.error)) ? (
            <>
              We could not tell if the order was placed. Check{" "}
              <Link href="/dashboard/customer/orders" className="underline">
                My orders
              </Link>{" "}
              before trying again.
            </>
          ) : (
            place.error.message
          )}
        </p>
      )}
      <div className="flex gap-2 p-3 pb-2">
        <button type="submit" className={gold} disabled={sending || checking}>
          {sending
            ? "Placing order…"
            : checking
              ? "Checking prices…"
              : "Place order"}
        </button>
        {!editing && (
          <button
            type="button"
            className={outline}
            onClick={() => setChanging(true)}
          >
            Change
          </button>
        )}
      </div>
      <p className="px-3 pb-2.5 text-xs leading-relaxed text-muted-foreground">
        Your phone and address stay in FarmCart. The AI does not see them.
      </p>
    </form>
  );
}
