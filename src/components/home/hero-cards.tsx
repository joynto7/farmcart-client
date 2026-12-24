"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { ProductImage } from "@/components/site/product-image";
import { type Product, taka } from "@/lib/types";

// Where the front, middle and back card sit.
const places = [
  "left-[10%] top-[8%] z-30 h-[78%] w-[52%] -rotate-3",
  "left-[47%] top-[20%] z-20 h-[64%] w-[36%]",
  "left-[68%] top-[30%] z-10 h-[50%] w-[30%] rotate-4",
];

/** A stack of real products. The dots choose which one is in front. */
export function HeroCards({ products }: { products: Product[] }) {
  const [front, setFront] = useState(0);
  if (products.length === 0) return null;

  return (
    <div>
      <div className="relative aspect-4/3 w-full">
        {places.map((place, index) => {
          const product = products[(front + index) % products.length];
          if (!product) return null;
          return (
            <div
              key={place}
              className={`absolute overflow-hidden rounded-2xl border-4 border-white shadow-xl transition-all ${place}`}
            >
              <ProductImage
                src={product.imageUrl}
                alt={product.name}
                className="size-full"
              />
              {index === 0 && (
                <>
                  <p className="absolute bottom-4 left-4 rounded-2xl bg-white/90 px-4 py-2 text-sm font-semibold">
                    {product.name}
                    <br />
                    {taka(product.price)} / {product.packSize}
                  </p>
                  <Link
                    href={`/products/${product.id}`}
                    aria-label={`See ${product.name}`}
                    className="absolute bottom-5 right-4 flex size-12 items-center justify-center rounded-full bg-white shadow"
                  >
                    <ArrowRight className="size-5" />
                  </Link>
                </>
              )}
            </div>
          );
        })}
      </div>
      <div className="mt-2 flex justify-center gap-2.5">
        {products.map((product, index) => (
          <button
            key={product.id}
            type="button"
            aria-label={`Show ${product.name}`}
            aria-pressed={index === front}
            onClick={() => setFront(index)}
            className={`size-2.5 rounded-full ${index === front ? "bg-forest" : "bg-line"}`}
          />
        ))}
      </div>
    </div>
  );
}
