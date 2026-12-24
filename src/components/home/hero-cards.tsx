"use client";

import { ArrowLeft, ArrowRight } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { ProductImage } from "@/components/site/product-image";
import { type Product, taka } from "@/lib/types";

// Where the front, middle and back card sit. The others wait behind, unseen.
const places = [
  "left-[4%] top-[8%] z-30 h-[78%] w-[70%] -rotate-3 sm:w-[56%]",
  "left-[48%] top-[18%] z-20 h-[64%] w-[38%] sm:left-[45%]",
  "left-[68%] top-[28%] z-10 h-[50%] w-[30%] rotate-4",
];
const waiting = "left-[68%] top-[28%] z-0 h-[50%] w-[30%] opacity-0";

const arrow =
  "flex size-11 items-center justify-center rounded-full border bg-card hover:bg-muted";

const SECONDS = 5;
const SWIPE = 40; // pixels a finger must move sideways

/**
 * A carousel of real products. It moves on by itself, waits while the mouse or
 * the keyboard is on it, and stops for good once the visitor takes over.
 */
export function HeroCards({ products }: { products: Product[] }) {
  const count = products.length;
  const [front, setFront] = useState(0);
  const [waits, setWaits] = useState(false);
  const [takenOver, setTakenOver] = useState(false);
  const touchStart = useRef(0);

  useEffect(() => {
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (count < 2 || waits || takenOver || calm) return;
    const timer = setInterval(
      () => setFront((now) => (now + 1) % count),
      SECONDS * 1000,
    );
    return () => clearInterval(timer);
  }, [count, waits, takenOver]);

  if (count === 0) return null;

  const show = (index: number) => {
    setTakenOver(true);
    setFront((index + count) % count);
  };

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Products from our farmers"
      onPointerEnter={() => setWaits(true)}
      onPointerLeave={() => setWaits(false)}
      onFocus={() => setWaits(true)}
      onBlur={() => setWaits(false)}
    >
      <div
        className="relative aspect-4/3 w-full touch-pan-y"
        onTouchStart={(event) => {
          touchStart.current = event.touches[0].clientX;
        }}
        onTouchEnd={(event) => {
          const moved = event.changedTouches[0].clientX - touchStart.current;
          if (count > 1 && Math.abs(moved) > SWIPE)
            show(front + (moved < 0 ? 1 : -1));
        }}
      >
        {products.map((product, index) => {
          const place = (index - front + count) % count;
          const isFront = place === 0;
          return (
            <div
              key={product.id}
              aria-hidden={!isFront}
              className={`absolute overflow-hidden rounded-2xl border-4 border-white shadow-xl transition-all duration-500 motion-reduce:transition-none ${places[place] ?? waiting}`}
            >
              <ProductImage
                src={product.imageUrl}
                alt={product.name}
                loading="eager"
                className="size-full"
              />
              {isFront && (
                <>
                  <p className="absolute bottom-4 left-3 right-18 w-fit rounded-2xl bg-white/90 px-3 py-2 sm:left-4 sm:px-4 text-sm font-semibold">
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
      {count > 1 && (
        <div className="flex items-center justify-center gap-3">
          <button
            type="button"
            aria-label="Previous product"
            className={arrow}
            onClick={() => show(front - 1)}
          >
            <ArrowLeft className="size-4" />
          </button>
          <div className="flex">
            {products.map((product, index) => (
              <button
                key={product.id}
                type="button"
                aria-label={`Show ${product.name}`}
                aria-pressed={index === front}
                onClick={() => show(index)}
                className="flex size-6 items-center justify-center"
              >
                <span
                  className={`size-2.5 rounded-full ${index === front ? "bg-forest" : "bg-line"}`}
                />
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-label="Next product"
            className={arrow}
            onClick={() => show(front + 1)}
          >
            <ArrowRight className="size-4" />
          </button>
        </div>
      )}
    </section>
  );
}
