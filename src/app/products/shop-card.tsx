"use client";

import { Heart } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { AddToCartButton } from "@/components/site/add-to-cart";
import { ProductImage } from "@/components/site/product-image";
import { type Product, taka } from "@/lib/types";

export function ShopCard({
  product,
  compact,
}: {
  product: Product;
  /** The landing page leaves out the farmer's name. */
  compact?: boolean;
}) {
  // The heart is not saved anywhere: the API has no wishlist.
  const [liked, setLiked] = useState(false);
  const href = `/products/${product.id}`;

  return (
    <article className="relative flex flex-col overflow-hidden rounded-2xl border bg-card">
      <Link href={href} tabIndex={-1} aria-hidden="true">
        <ProductImage
          src={product.imageUrl}
          alt=""
          className="aspect-16/10 w-full"
        />
      </Link>
      <button
        type="button"
        aria-label={`Save ${product.name}`}
        aria-pressed={liked}
        onClick={() => setLiked(!liked)}
        className="absolute right-2 top-2 flex size-9 items-center justify-center rounded-full bg-black/40 text-white"
      >
        <Heart className={`size-4.5 ${liked ? "fill-white" : ""}`} />
      </button>
      <div className="flex grow flex-col p-3.5">
        <h2 className="font-bold">
          <Link href={href} className="hover:underline">
            {product.name}
          </Link>
        </h2>
        {!compact && (
          <p className="mt-1 text-xs text-muted-foreground">
            by {product.farmer.name}
          </p>
        )}
        <div className="mt-auto flex items-center justify-between gap-2 pt-2">
          <p className="min-w-0 text-xs text-muted-foreground">
            <strong className="text-lg text-foreground">
              {taka(product.price)}
            </strong>{" "}
            / {product.packSize}
          </p>
          <AddToCartButton product={product} icon />
        </div>
      </div>
    </article>
  );
}
