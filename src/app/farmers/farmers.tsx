"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { ArrowRight, MapPin, Navigation, Package } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Chips, Empty, LoadError, Loading } from "@/components/dashboard/ui";
import { FarmMap } from "@/components/farm/map";
import { PageHero } from "@/components/shop/page-hero";
import { ProductImage } from "@/components/site/product-image";
import { api } from "@/lib/api";
import {
  browserLocation,
  dhaka,
  distanceKm,
  type FarmSummary,
  type Point,
  useMyPlace,
} from "@/lib/farm";
import { card, field, look, textLink } from "@/lib/look";

/** Turns a typed area into a place, using OpenStreetMap's search. */
async function findArea(area: string): Promise<Point> {
  const query = new URLSearchParams({
    format: "json",
    limit: "1",
    countrycodes: "bd",
    q: area,
  });
  const response = await fetch(
    `https://nominatim.openstreetmap.org/search?${query}`,
  ).catch(() => null);
  if (!response?.ok) throw new Error("The area search is not available now");
  const [found] = await response.json();
  if (!found) throw new Error("That area was not found");
  return { latitude: Number(found.lat), longitude: Number(found.lon) };
}

const distances: [string, string][] = [
  ["5", "Within 5 km"],
  ["10", "Within 10 km"],
  ["25", "Within 25 km"],
  ["all", "Any distance"],
];

// Pictures for the three farms of the seed data, until they add their own.
const demoPhotos: Record<string, string> = {
  "Green Valley Farm": "/shop/farmers/green-valley.jpg",
  "Karim Farm": "/shop/farmers/karim.jpg",
  "Rahim Agro": "/shop/farmers/rahim.jpg",
};

export function Farmers() {
  const search = (useSearchParams().get("search") ?? "").trim().toLowerCase();
  const { place, setPlace } = useMyPlace();
  const [placeName, setPlaceName] = useState("Your location");
  const [within, setWithin] = useState("10");
  const [sort, setSort] = useState("near");
  const [selected, setSelected] = useState<string>();
  const farms = useQuery({
    queryKey: ["farmers"],
    queryFn: () =>
      api<{ farmers: FarmSummary[] }>("/farmers").then((data) => data.farmers),
  });
  // null means "ask the browser"; text means "look this area up".
  const locate = useMutation({
    mutationFn: (area: string | null) =>
      area === null ? browserLocation() : findArea(area),
    onSuccess: (point, area) => {
      setPlace(point);
      setPlaceName(area ?? "Your location");
      setSelected(undefined);
    },
    onError: (error) => toast.error(error.message),
  });

  const radius = place && within !== "all" ? Number(within) : undefined;
  const list = (farms.data ?? [])
    .flatMap((farm) =>
      farm.location
        ? [
            {
              ...farm,
              location: farm.location,
              km: place ? distanceKm(place, farm.location) : null,
            },
          ]
        : [],
    )
    .filter((farm) => (farm.km ?? 0) <= (radius ?? Number.POSITIVE_INFINITY))
    .filter((farm) =>
      `${farm.name} ${farm.area}`.toLowerCase().includes(search),
    )
    .sort((a, b) =>
      sort === "name"
        ? a.name.localeCompare(b.name)
        : sort === "products"
          ? b.productCount - a.productCount
          : (a.km ?? 0) - (b.km ?? 0),
    );
  const markers = list.map((farm) => ({
    id: farm.id,
    label: farm.name,
    ...farm.location,
  }));
  const current = list.find((farm) => farm.id === selected);

  return (
    <>
      <PageHero
        title="Farmers near you"
        text="Buy from farms close to home. Distance is measured from your location."
      />
      <section className={`${card} flex flex-col gap-4`}>
        <div className="flex flex-wrap items-center gap-3">
          <p className="mr-auto flex items-center gap-2.5">
            <MapPin className="size-5 shrink-0 text-primary" aria-hidden />
            <span>
              Your location:{" "}
              <strong>{place ? placeName : "not set yet"}</strong>
            </span>
            {place && (
              <button
                type="button"
                className={textLink}
                onClick={() => setPlace(null)}
              >
                Clear
              </button>
            )}
          </p>
          <button
            type="button"
            className={look.primary}
            disabled={locate.isPending}
            onClick={() => locate.mutate(null)}
          >
            <Navigation className="size-4 fill-current" aria-hidden />
            Use my location
          </button>
          <form
            className="flex flex-wrap items-center gap-3 max-sm:w-full"
            onSubmit={(event) => {
              event.preventDefault();
              const area = String(
                new FormData(event.currentTarget).get("area"),
              ).trim();
              if (area) locate.mutate(area);
            }}
          >
            <label htmlFor="area" className="font-semibold">
              or type your area
            </label>
            <input
              id="area"
              name="area"
              placeholder="Enter area name..."
              className={`${field} w-48 flex-1`}
            />
            <button
              type="submit"
              className={look.outline}
              disabled={locate.isPending}
            >
              Find
            </button>
          </form>
        </div>
        <Chips
          label="Distance"
          options={distances}
          value={place ? within : "all"}
          onChange={(value = "all") => {
            if (!place && value !== "all")
              toast.info("Set your location first");
            setWithin(value);
          }}
        />
      </section>

      <div className="flex flex-wrap items-stretch gap-5">
        <div className="flex min-w-0 flex-[1_1_440px] flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-bold">
              Available farmers{" "}
              <span className="font-normal text-muted-foreground">
                ({list.length})
              </span>
            </h2>
            <label className="flex items-center gap-3 text-sm text-muted-foreground">
              Sort by:
              <select
                value={sort}
                onChange={(event) => setSort(event.target.value)}
                className={`${field} text-foreground`}
              >
                <option value="near">Nearest first</option>
                <option value="products">Most products</option>
                <option value="name">Name</option>
              </select>
            </label>
          </div>
          {farms.isPending ? (
            <Loading />
          ) : farms.error ? (
            <LoadError error={farms.error} />
          ) : list.length === 0 ? (
            <Empty>No farms found. Try a longer distance.</Empty>
          ) : (
            <ul className="flex flex-col gap-2.5">
              {list.map((farm) => {
                const photo = farm.photoUrl || demoPhotos[farm.name];
                return (
                  <li
                    key={farm.id}
                    className={`flex flex-wrap items-center gap-x-6 gap-y-3 rounded-2xl border bg-card p-3 ${farm.id === selected ? "border-primary" : ""}`}
                  >
                    <div className="relative">
                      {photo ? (
                        <ProductImage
                          src={photo}
                          alt=""
                          className="h-26 w-32 rounded-lg"
                        />
                      ) : (
                        <span
                          aria-hidden
                          className="flex h-26 w-32 items-center justify-center rounded-lg bg-mint text-3xl font-bold text-green-ink"
                        >
                          {farm.name.charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-44 flex-1 text-muted-foreground">
                      <h3 className="text-lg font-bold text-foreground">
                        {farm.name}
                      </h3>
                      <p className="mt-1.5 flex items-center gap-2">
                        <MapPin className="size-3.5" aria-hidden />
                        {farm.area}
                      </p>
                      <p className="mt-1 flex items-center gap-2">
                        <Package className="size-3.5" aria-hidden />
                        {farm.productCount}{" "}
                        {farm.productCount === 1 ? "product" : "products"}
                      </p>
                      {farm.km !== null && (
                        <p className="mt-2 inline-block rounded-full bg-mint px-3 py-1 text-xs font-semibold text-foreground">
                          {farm.km.toFixed(farm.km < 10 ? 1 : 0)} km away
                        </p>
                      )}
                    </div>
                    <Link href={`/farmers/${farm.id}`} className={look.outline}>
                      View farm <ArrowRight className="size-4" aria-hidden />
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
          <p className="text-xs text-muted-foreground">
            Your location stays in your browser. A typed area is looked up with
            OpenStreetMap.
          </p>
        </div>
        <FarmMap
          label="Map of farms"
          className="min-h-124 min-w-0 flex-[1_1_440px]"
          center={current?.location ?? place ?? dhaka}
          zoom={11}
          fit={!selected}
          you={place}
          radiusKm={selected ? undefined : radius}
          leaf
          markers={markers}
          onSelect={setSelected}
          onSearchArea={(point) => {
            setPlace(point);
            setPlaceName("Map area");
            setSelected(undefined);
          }}
        />
      </div>
    </>
  );
}
