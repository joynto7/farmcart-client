"use client";

import { ChevronDown, Funnel } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { useState } from "react";
import { card, cardTitle, field, look, textLink } from "@/lib/look";
import { categories } from "@/lib/types";

export type Filters = {
  search: string;
  category: string[];
  farmerId: string[];
  stock: "in" | "out";
  minPrice: string;
  maxPrice: string;
  sort: string;
};

const MAX_PRICE = 5000;
const icons = {
  FRUITS: "🍎",
  VEGETABLES: "🥬",
  GRAINS: "🌾",
  DAIRY_EGGS: "🥛",
  HONEY_SPICES: "🍯",
};
const box = "size-4 shrink-0 accent-primary";
const row = "flex min-h-9 cursor-pointer items-center gap-2.5";

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <details open className="group border-t py-3">
      <summary className="flex cursor-pointer list-none items-center justify-between font-bold">
        {title}
        <ChevronDown className="size-4 group-open:rotate-180" aria-hidden />
      </summary>
      <div className="pt-2">{children}</div>
    </details>
  );
}

/** A GET form, so the URL holds every filter and can be shared. */
export function FilterPanel({
  values,
  farmers,
}: {
  values: Filters;
  farmers: { id: string; name: string }[];
}) {
  const [picked, setPicked] = useState(values.category);
  const [min, setMin] = useState(values.minPrice);
  const [max, setMax] = useState(values.maxPrice);
  const [showAll, setShowAll] = useState(false);
  // A phone shows the products first, so the filters start folded there.
  const [open, setOpen] = useState(false);
  // Sliders need numbers that stay inside 0..MAX_PRICE.
  const low = Math.min(Number(min || 0), MAX_PRICE);
  const high = Math.min(Number(max || MAX_PRICE), MAX_PRICE);

  return (
    <Form
      id="filters"
      action="/products"
      scroll={false}
      aria-label="Filters"
      className={`${card} px-4 py-3 ${open ? "" : "max-md:[&>.fold]:hidden"}`}
    >
      <input type="hidden" name="search" value={values.search} />
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-expanded={open}
          onClick={() => setOpen(!open)}
          className={`${cardTitle} min-h-11 md:hidden`}
        >
          Filters
          <ChevronDown
            className={`size-5 ${open ? "rotate-180" : ""}`}
            aria-hidden
          />
        </button>
        <span className={`${cardTitle} max-md:hidden`}>Filters</span>
        <Link href="/products" className={textLink}>
          Clear all
        </Link>
      </div>

      <div className="fold">
        <Section title="Category">
          <label className={row}>
            <input
              type="checkbox"
              className={box}
              checked={picked.length === 0}
              onChange={() => setPicked([])}
            />
            <span aria-hidden>🌱</span> All categories
          </label>
          {categories.map(({ value, label }) => (
            <label key={value} className={row}>
              <input
                type="checkbox"
                name="category"
                value={value}
                className={box}
                checked={picked.includes(value)}
                onChange={(event) =>
                  setPicked(
                    event.target.checked
                      ? [...picked, value]
                      : picked.filter((item) => item !== value),
                  )
                }
              />
              <span aria-hidden>{icons[value]}</span> {label}
            </label>
          ))}
        </Section>

        <Section title="Price range (৳)">
          <div className="price-range relative h-5">
            <div className="absolute inset-x-1 top-2 h-1 rounded bg-primary" />
            <input
              type="range"
              aria-label="Lowest price"
              min={0}
              max={MAX_PRICE}
              step={10}
              value={low}
              onChange={(event) => {
                const value = Math.min(Number(event.target.value), high);
                setMin(value ? String(value) : "");
              }}
            />
            <input
              type="range"
              aria-label="Highest price"
              min={0}
              max={MAX_PRICE}
              step={10}
              value={high}
              onChange={(event) => {
                const value = Math.max(Number(event.target.value), low);
                setMax(value < MAX_PRICE ? String(value) : "");
              }}
            />
          </div>
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>৳0</span>
            <span>৳5,000+</span>
          </div>
          <div className="mt-2.5 flex justify-between gap-2.5">
            {[
              { name: "minPrice", label: "Min", value: min, set: setMin },
              { name: "maxPrice", label: "Max", value: max, set: setMax },
            ].map((price) => (
              <label
                key={price.name}
                className={`${field} flex flex-1 items-center gap-1 text-muted-foreground`}
              >
                ৳
                <input
                  type="number"
                  // An empty field is left out of the URL.
                  name={price.value ? price.name : undefined}
                  aria-label={`${price.label} price`}
                  placeholder={price.label}
                  min={0}
                  step={1}
                  value={price.value}
                  onChange={(event) => price.set(event.target.value)}
                  className="w-full min-w-0 bg-transparent text-foreground outline-none"
                />
              </label>
            ))}
          </div>
        </Section>

        <Section title="Farmer">
          {farmers.map((farmer, index) => (
            <label
              key={farmer.id}
              // Hidden rows stay in the form, so their ticks are still sent.
              className={`${row} ${showAll || index < 3 || values.farmerId.includes(farmer.id) ? "" : "hidden"}`}
            >
              <input
                type="checkbox"
                name="farmerId"
                value={farmer.id}
                defaultChecked={values.farmerId.includes(farmer.id)}
                className={box}
              />
              {farmer.name}
            </label>
          ))}
          {farmers.length > 3 && (
            <button
              type="button"
              onClick={() => setShowAll(!showAll)}
              className={textLink}
            >
              {showAll ? "Show less" : "Show more"}
              <ChevronDown className="size-3" aria-hidden />
            </button>
          )}
        </Section>

        <Section title="Availability">
          {[
            { value: "in", label: "In stock" },
            { value: "out", label: "Out of stock" },
          ].map((option) => (
            <label key={option.value} className={row}>
              <input
                type="radio"
                name="stock"
                value={option.value}
                defaultChecked={values.stock === option.value}
                className={box}
              />
              {option.label}
            </label>
          ))}
        </Section>

        <button type="submit" className={`${look.primary} w-full`}>
          <Funnel className="size-4" aria-hidden /> Apply filters
        </button>
      </div>
    </Form>
  );
}

/** Part of the filter form, though it sits above the grid. */
export function SortSelect({ value }: { value: string }) {
  return (
    <label className="flex items-center justify-end gap-3 text-muted-foreground">
      Sort by:
      <select
        form="filters"
        name="sort"
        defaultValue={value}
        onChange={(event) => event.currentTarget.form?.requestSubmit()}
        className={`${field} text-foreground`}
      >
        <option value="newest">Newest first</option>
        <option value="price_asc">Price: Low to High</option>
        <option value="price_desc">Price: High to Low</option>
        <option value="name">Name</option>
      </select>
    </label>
  );
}
