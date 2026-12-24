"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import { useRef } from "react";
import { ShopCard } from "@/app/products/shop-card";
import type { Product } from "@/lib/types";

const arrow =
  "flex size-11 items-center justify-center rounded-full border bg-card hover:bg-muted";

/** A row of products that the arrows scroll sideways. */
export function ProductRow({ products }: { products: Product[] }) {
  const row = useRef<HTMLUListElement>(null);
  const scroll = (direction: number) =>
    row.current?.scrollBy({
      left: direction * row.current.clientWidth,
      behavior: "smooth",
    });

  return (
    <>
      <div className="absolute right-6 top-0 flex gap-3">
        <button
          type="button"
          aria-label="Previous products"
          className={arrow}
          onClick={() => scroll(-1)}
        >
          <ArrowLeft className="size-4" />
        </button>
        <button
          type="button"
          aria-label="Next products"
          className={arrow}
          onClick={() => scroll(1)}
        >
          <ArrowRight className="size-4" />
        </button>
      </div>
      <ul
        ref={row}
        className="flex snap-x gap-7 overflow-x-auto pb-4 [scrollbar-width:none]"
      >
        {products.map((product) => (
          <li
            key={product.id}
            className="w-full shrink-0 snap-start *:h-full sm:w-[calc((100%-28px)/2)] lg:w-[calc((100%-112px)/5)]"
          >
            <ShopCard product={product} compact />
          </li>
        ))}
      </ul>
    </>
  );
}
