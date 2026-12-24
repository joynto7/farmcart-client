"use client";

import { ShoppingCart } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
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
import { MAX_LINES, maxQuantity, useCart } from "@/lib/cart";
import { type Product, taka } from "@/lib/types";
import { useUser } from "./use-user";

function useAddToCart(product: Product) {
  const { data: user } = useUser();
  const [otherFarmer, setOtherFarmer] = useState<string | null>(null);
  const [pending, setPending] = useState(1);

  function add(quantity: number) {
    if (user && user.role !== "CUSTOMER") {
      toast.error("Only customer accounts can order");
      return;
    }
    const { items } = useCart.getState();
    const first = items[0];
    if (first && first.farmerId !== product.farmerId) {
      setPending(quantity);
      setOtherFarmer(first.farmerName);
      return;
    }
    const inCart =
      items.find((item) => item.productId === product.id)?.quantity ?? 0;
    if (!inCart && items.length >= MAX_LINES) {
      toast.error(`A cart can hold ${MAX_LINES} different products`);
      return;
    }
    if (inCart >= maxQuantity(product.stock)) {
      toast.error(`Your cart already has all ${inCart} available packs`);
      return;
    }
    useCart.getState().add(product, quantity);
    toast.success(`${product.name} added to your cart`);
  }

  const dialog = (
    <AlertDialog
      open={otherFarmer !== null}
      onOpenChange={(open) => !open && setOtherFarmer(null)}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Start a new cart?</AlertDialogTitle>
          <AlertDialogDescription>
            Your cart has products from {otherFarmer}. One order can only hold
            products from one farmer.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Keep my cart</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              useCart.getState().replace(product, pending);
              toast.success(`New cart started with ${product.name}`);
            }}
          >
            Start new cart
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );

  return { add, dialog };
}

/** Button on a product card. */
export function AddToCartButton({
  product,
  icon,
}: {
  product: Product;
  /** Show a cart icon instead of the words. */
  icon?: boolean;
}) {
  const { add, dialog } = useAddToCart(product);
  const soldOut = product.stock === 0;

  return (
    <>
      <Button
        type="button"
        variant="outline"
        className={icon ? "w-11 px-0" : ""}
        disabled={soldOut}
        aria-label={
          soldOut
            ? `${product.name} is out of stock`
            : `Add ${product.name} to cart`
        }
        onClick={() => add(1)}
      >
        {icon ? (
          <ShoppingCart aria-hidden />
        ) : soldOut ? (
          "Sold out"
        ) : (
          "Add to cart"
        )}
      </Button>
      {dialog}
    </>
  );
}

/** Quantity picker and button on the product page. */
export function BuyBox({ product }: { product: Product }) {
  const { add, dialog } = useAddToCart(product);
  const [quantity, setQuantity] = useState(1);

  if (product.stock === 0) {
    return (
      <Button type="button" className="w-full" disabled>
        Sold out
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      <fieldset className="flex h-11 items-center overflow-hidden rounded-lg border-[1.5px] border-input">
        <legend className="sr-only">Quantity</legend>
        <Button
          type="button"
          variant="ghost"
          className="h-full w-11 rounded-none border-0 bg-background text-lg font-normal"
          aria-label="Decrease quantity"
          disabled={quantity <= 1}
          onClick={() => setQuantity(quantity - 1)}
        >
          −
        </Button>
        <output className="min-w-11 text-center font-semibold">
          {quantity}
        </output>
        <Button
          type="button"
          variant="ghost"
          className="h-full w-11 rounded-none border-0 bg-background text-lg font-normal"
          aria-label="Increase quantity"
          disabled={quantity >= maxQuantity(product.stock)}
          onClick={() => setQuantity(quantity + 1)}
        >
          +
        </Button>
      </fieldset>
      <Button
        type="button"
        className="flex-[1_1_200px]"
        onClick={() => add(quantity)}
      >
        Add to cart · {taka(product.price * quantity)}
      </Button>
      {dialog}
    </div>
  );
}
