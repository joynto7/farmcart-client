"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { DeliveryFields } from "@/components/customer/delivery-fields";
import { Loading, PageTitle } from "@/components/dashboard/ui";
import { AuthLink } from "@/components/site/auth-link";
import { ProductImage } from "@/components/site/product-image";
import { useUser } from "@/components/site/use-user";
import { Button } from "@/components/ui/button";
import type { Profile } from "@/lib/account";
import { api } from "@/lib/api";
import {
  type CartChange,
  type CartItem,
  cartChange,
  maxQuantity,
  useCart,
} from "@/lib/cart";
import {
  type Delivery,
  deliverySchema,
  startingDelivery,
} from "@/lib/delivery";
import { card, cardTitle, look } from "@/lib/look";
import type { OrderList } from "@/lib/orders";
import { type Product, taka, type User } from "@/lib/types";

type Changes = Record<string, CartChange>;

/**
 * The saved cart may be old, so ask the API for today's prices and stock first.
 * Returns what changed for each product, or null while it is still checking.
 */
function useFreshCart() {
  const [changes, setChanges] = useState<Changes | null>(null);

  useEffect(() => {
    let active = true;
    async function check() {
      const found: Changes = {};
      await useCart.persist.rehydrate();
      await Promise.all(
        useCart.getState().items.map(async (item) => {
          const { productId, name } = item;
          const response = await fetch(`/api/products/${productId}`).catch(
            () => null,
          );
          if (response?.ok) {
            const { product } = (await response.json()) as { product: Product };
            if (product.stock > 0) {
              const change = cartChange(item, product);
              if (change) found[productId] = change;
              return useCart.getState().refresh(product);
            }
          } else if (response?.status !== 404) return; // API is down: keep the item
          useCart.getState().remove(productId);
          toast.info(`${name} is no longer available and was removed`, {
            id: productId,
          });
        }),
      );
      if (active) setChanges(found);
    }
    check();
    return () => {
      active = false;
    };
  }, []);

  return changes;
}

/** The phone and address this customer used before, to fill in the form. */
function useSavedDelivery(user?: User | null) {
  return useQuery({
    queryKey: ["saved-delivery", user?.id],
    queryFn: async () => {
      const [{ profile }, { orders }] = await Promise.all([
        api<{ profile: Profile }>("/auth/profile"),
        api<OrderList>("/orders?page=1&limit=1"),
      ]);
      return { profile, lastOrder: orders[0] };
    },
    enabled: user?.role === "CUSTOMER",
    retry: false, // the form also works empty
  });
}

function ChangeNote({ change }: { change: CartChange }) {
  const { quantity, price, packSize } = change;
  return (
    <output className="mt-1.5 block rounded-lg bg-sand px-3 py-2 text-sm font-semibold text-amber-ink">
      {[
        quantity &&
          `Only ${quantity.to} left. We changed your quantity from ${quantity.from} to ${quantity.to}.`,
        price &&
          `The price is now ${taka(price.to)}. It was ${taka(price.from)}.`,
        packSize && `The pack is now ${packSize.to}. It was ${packSize.from}.`,
      ]
        .filter(Boolean)
        .join(" ")}
    </output>
  );
}

function Line({ item, change }: { item: CartItem; change?: CartChange }) {
  const { setQuantity, remove } = useCart.getState();
  return (
    <li className="flex flex-wrap items-center gap-4 border-t p-4">
      <ProductImage src={item.imageUrl} alt="" className="size-20 rounded-lg" />
      <div className="min-w-0 flex-[1_1_180px]">
        <strong className="block">{item.name}</strong>
        <span className="text-sm text-muted-foreground">
          {item.packSize} · {taka(item.price)} each
        </span>
        {change && <ChangeNote change={change} />}
      </div>
      <fieldset className="flex items-center overflow-hidden rounded-lg border-[1.5px] border-input">
        <legend className="sr-only">Quantity of {item.name}</legend>
        <Button
          variant="ghost"
          className="size-11 rounded-none border-0 bg-background text-lg font-normal"
          aria-label={`Decrease quantity of ${item.name}`}
          disabled={item.quantity <= 1}
          onClick={() => setQuantity(item.productId, item.quantity - 1)}
        >
          −
        </Button>
        <output className="min-w-9 text-center font-semibold">
          {item.quantity}
        </output>
        <Button
          variant="ghost"
          className="size-11 rounded-none border-0 bg-background text-lg font-normal"
          aria-label={`Increase quantity of ${item.name}`}
          disabled={item.quantity >= maxQuantity(item.stock)}
          onClick={() => setQuantity(item.productId, item.quantity + 1)}
        >
          +
        </Button>
      </fieldset>
      <strong className="min-w-18 text-right text-lg">
        {taka(item.price * item.quantity)}
      </strong>
      <Button
        variant="ghost"
        className=" text-danger hover:text-danger"
        aria-label={`Remove ${item.name}`}
        onClick={() => remove(item.productId)}
      >
        Remove
      </Button>
    </li>
  );
}

export function CartView() {
  const changes = useFreshCart();
  const { data: user, isPending } = useUser();
  const saved = useSavedDelivery(user);
  if (!changes || isPending) return <Loading />;
  return (
    // The key empties the form for the next person when someone logs in or out.
    <Checkout
      key={user?.id ?? "visitor"}
      user={user}
      changes={changes}
      start={startingDelivery(
        useCart.getState().typed,
        saved.data?.profile,
        saved.data?.lastOrder,
      )}
    />
  );
}

function Checkout({
  user,
  changes,
  start,
}: {
  user?: User | null;
  changes: Changes;
  /** Fills the delivery form, but never over something the customer typed. */
  start: Delivery;
}) {
  const items = useCart((cart) => cart.items);
  const router = useRouter();
  const queryClient = useQueryClient();
  const { register, handleSubmit, formState } = useForm<Delivery>({
    resolver: zodResolver(deliverySchema),
    values: start,
    resetOptions: { keepDirtyValues: true },
  });
  const total = items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  const checkout = useMutation({
    mutationFn: async (delivery: Delivery) => {
      const { order } = await api<{ order: { id: string } }>("/orders", {
        ...delivery,
        items: items.map(({ productId, quantity }) => ({
          productId,
          quantity,
        })),
      });
      try {
        const { url } = await api<{ url: string }>(
          `/payments/orders/${order.id}`,
          {},
        );
        return { orderId: order.id, url, problem: null };
      } catch (error) {
        return {
          orderId: order.id,
          url: null,
          problem: (error as Error).message,
        };
      }
    },
    // The order exists now, so the cart is emptied even if the payment page fails.
    onSuccess: ({ orderId, url, problem }) => {
      useCart.getState().clear();
      for (const key of ["orders", "stats"])
        queryClient.removeQueries({ queryKey: [key] });
      if (url) return window.location.assign(url);
      toast.error(`Your order is saved. ${problem}`);
      router.push(`/dashboard/customer/orders/${orderId}`);
    },
    onError: (error) => toast.error(error.message),
  });

  if (items.length === 0) {
    return (
      <>
        <PageTitle title="Cart and checkout" />
        <div className="flex flex-col items-center gap-4 rounded-2xl border border-dashed p-10 text-center">
          <p>
            {checkout.isSuccess
              ? "Taking you to your order…"
              : "Your cart is empty."}
          </p>
          <Link href="/products" className={look.primary}>
            Browse products
          </Link>
        </div>
      </>
    );
  }

  const canOrder = user?.role === "CUSTOMER";

  return (
    <>
      <PageTitle title="Cart and checkout">
        All items are from{" "}
        <strong className="text-foreground">{items[0].farmerName}</strong>.
      </PageTitle>
      <form
        noValidate
        onSubmit={handleSubmit((values) => checkout.mutate(values))}
        className="flex flex-wrap items-start gap-6"
      >
        <div className="flex min-w-0 flex-[999_1_440px] flex-col gap-6">
          <section
            aria-label="Cart items"
            className="overflow-hidden rounded-2xl border"
          >
            <h2 className="px-5 py-4 text-lg font-bold">Your items</h2>
            <ul>
              {items.map((item) => (
                <Line
                  key={item.productId}
                  item={item}
                  change={changes[item.productId]}
                />
              ))}
            </ul>
          </section>
          <section className={`${card} flex flex-col gap-4`}>
            <h2 className={cardTitle}>Delivery details</h2>
            <DeliveryFields
              register={register}
              errors={formState.errors}
              onType={useCart.getState().setTyped}
            />
          </section>
        </div>
        <aside
          aria-label="Order summary"
          className="flex flex-[1_1_260px] flex-col gap-3.5 rounded-2xl border p-5"
        >
          <h2 className={cardTitle}>Order summary</h2>
          {items.map((item) => (
            <div key={item.productId} className="flex justify-between gap-3">
              <span>
                {item.name} × {item.quantity}
              </span>
              <span>{taka(item.price * item.quantity)}</span>
            </div>
          ))}
          <div className="flex items-baseline justify-between border-t pt-3.5">
            <strong>Total</strong>
            <strong className="text-2xl">{taka(total)}</strong>
          </div>
          {canOrder ? (
            <Button type="submit" disabled={checkout.isPending}>
              {checkout.isPending
                ? "Placing order…"
                : `Place order and pay ${taka(total)}`}
            </Button>
          ) : user ? (
            <p role="alert" className="text-sm">
              Only customer accounts can order.
            </p>
          ) : (
            <AuthLink href="/login" className={look.primary}>
              Log in to order
            </AuthLink>
          )}
          <p className="text-xs text-muted-foreground">
            You will pay on SSLCommerz. If you leave before paying, the order
            waits in My orders.
          </p>
          <Link href="/products" className={look.outline}>
            Continue shopping
          </Link>
        </aside>
      </form>
    </>
  );
}
