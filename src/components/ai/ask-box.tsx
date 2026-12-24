"use client";

import { useMutation } from "@tanstack/react-query";
import { MapPin, Sparkles } from "lucide-react";
import Link from "next/link";
import { useId, useState } from "react";
import { toast } from "sonner";
import { AuthLink } from "@/components/site/auth-link";
import { useUser } from "@/components/site/use-user";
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
import { Button } from "@/components/ui/button";
import { type Answer, type Basket, useAiCompany, useAiEnabled } from "@/lib/ai";
import { api } from "@/lib/api";
import { useCart } from "@/lib/cart";
import { browserLocation, type Point } from "@/lib/farm";
import { field } from "@/lib/look";
import { taka } from "@/lib/types";

function addToCart(basket: Basket, replace: boolean) {
  useCart.getState().addBasket(basket.items, replace);
  toast.success(`Added ${basket.farmer.name}'s basket to your cart`);
}

/** "Tell us what you need": the AI turns a sentence into ready baskets. */
export function AskBox({ className = "" }: { className?: string }) {
  const id = useId();
  const ai = useAiEnabled();
  const company = useAiCompany();
  const { data: user, isPending } = useUser();
  const [text, setText] = useState("");
  // Asked for here, and sent only with this box's requests.
  const [place, setPlace] = useState<Point | null>(null);
  const [replacing, setReplacing] = useState<Basket | null>(null);

  const ask = useMutation({
    mutationFn: () =>
      api<Answer>("/ai/ask", {
        text,
        location: place
          ? { latitude: place.latitude, longitude: place.longitude }
          : undefined,
      }),
    onError: (error) => toast.error(error.message),
  });
  const locate = useMutation({
    mutationFn: browserLocation,
    onSuccess: setPlace,
    onError: (error) => toast.error(error.message),
  });

  if (!ai || isPending || (user && user.role !== "CUSTOMER")) return null;

  function choose(basket: Basket) {
    const first = useCart.getState().items[0];
    if (first && first.farmerId !== basket.farmer.id) setReplacing(basket);
    else addToCart(basket, false);
  }

  return (
    <section
      aria-labelledby={`${id}-title`}
      className={`flex flex-col gap-3 rounded-2xl border bg-card p-5 ${className}`}
    >
      <h2
        id={`${id}-title`}
        className="flex items-center gap-2 text-lg font-bold"
      >
        <Sparkles className="size-5 text-primary" aria-hidden />
        Tell us what you need
      </h2>
      {!user ? (
        <p className="text-sm">
          <AuthLink
            href="/login"
            className="font-semibold text-primary underline"
          >
            Log in to use
          </AuthLink>{" "}
          this. Write in Bangla or English and get a ready cart.
        </p>
      ) : (
        <>
          <form
            className="flex flex-wrap gap-2.5"
            onSubmit={(event) => {
              event.preventDefault();
              if (text.trim() && !ask.isPending) ask.mutate();
            }}
          >
            <label htmlFor={id} className="sr-only">
              What do you need?
            </label>
            <input
              id={id}
              value={text}
              maxLength={500}
              onChange={(event) => setText(event.target.value)}
              placeholder="৪ জনের জন্য টাটকা সবজি, ৫০০ টাকার মধ্যে"
              className={`${field} flex-[1_1_260px]`}
            />
            <Button type="submit" disabled={ask.isPending || !text.trim()}>
              {ask.isPending ? "Looking through the farms…" : "Ask"}
            </Button>
          </form>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <button
              type="button"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-primary"
              disabled={locate.isPending}
              onClick={() => (place ? setPlace(null) : locate.mutate())}
            >
              <MapPin className="size-4" aria-hidden />
              {place ? "Stop using my location" : "Use my location"}
            </button>
            <p className="min-w-0 flex-[1_1_280px] text-xs text-muted-foreground">
              What you type is sent to {company}. If you share your location,
              FarmCart uses it to measure distance and does not save it.
            </p>
          </div>
        </>
      )}

      {ask.data && !ask.isPending && (
        <div className="flex flex-col gap-3 border-t pt-4" aria-live="polite">
          <p className="text-sm">{ask.data.message}</p>
          {ask.data.baskets.length === 0 && (
            <p className="text-muted-foreground">
              Nothing matched. Try other words.
            </p>
          )}
          <ul className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-3">
            {ask.data.baskets.map((basket) => (
              <li
                key={`${basket.farmer.id}-${basket.items.map((item) => item.product.id).join()}`}
                className="flex flex-col gap-2 rounded-2xl border p-4"
              >
                <Link
                  href={`/farmers/${basket.farmer.id}`}
                  className="text-lg font-bold"
                >
                  {basket.farmer.name}
                  {basket.distanceKm !== null && (
                    <span className="font-sans text-xs font-normal text-muted-foreground">
                      {" "}
                      · {basket.distanceKm} km
                    </span>
                  )}
                </Link>
                <ul className="flex flex-col gap-1 text-sm">
                  {basket.items.map(({ product, quantity }) => (
                    <li key={product.id} className="flex justify-between gap-3">
                      <span>
                        {product.name} · {product.packSize} × {quantity}
                      </span>
                      <span>{taka(product.price * quantity)}</span>
                    </li>
                  ))}
                </ul>
                <p className="mt-auto flex justify-between border-t pt-2 font-semibold">
                  <span>Total</span>
                  <span>{taka(basket.total)}</span>
                </p>
                {basket.overBudget && ask.data.budget !== null && (
                  <p className="text-xs text-destructive">
                    {taka(basket.total - ask.data.budget)} over your budget
                  </p>
                )}
                <Button
                  type="button"
                  variant="outline"
                  className="h-11 font-semibold"
                  onClick={() => choose(basket)}
                >
                  Add to cart
                </Button>
              </li>
            ))}
          </ul>
          <Link
            href="/dashboard/customer/cart"
            className="self-start font-semibold text-primary underline"
          >
            View cart
          </Link>
        </div>
      )}

      <AlertDialog
        open={replacing !== null}
        onOpenChange={(open) => !open && setReplacing(null)}
      >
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
            <AlertDialogAction
              onClick={() => replacing && addToCart(replacing, true)}
            >
              Start new cart
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
