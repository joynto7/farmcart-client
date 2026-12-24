"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { Empty, LoadError, Loading } from "@/components/dashboard/ui";
import { FarmMap } from "@/components/farm/map";
import { ProductCard } from "@/components/site/product-card";
import { ProductImage } from "@/components/site/product-image";
import { api } from "@/lib/api";
import { distanceKm, type Farm, useMyPlace } from "@/lib/farm";
import { card, cardTitle, textLink } from "@/lib/look";
import { categories } from "@/lib/types";

export function FarmView({ id }: { id: string }) {
  const farm = useQuery({
    queryKey: ["farm", id],
    queryFn: () =>
      api<{ farmer: Farm }>(`/farmers/${encodeURIComponent(id)}`).then(
        (data) => data.farmer,
      ),
    retry: false,
  });
  if (farm.isPending) return <Loading />;
  if (farm.error) return <LoadError error={farm.error} />;
  return <Details farm={farm.data} />;
}

function Details({ farm }: { farm: Farm }) {
  const place = useMyPlace((state) => state.place);
  const { location, contact } = farm;
  const sells = categories.filter((category) =>
    farm.products.some((product) => product.category === category.value),
  );
  const facts = [
    farm.area,
    place && location
      ? `${distanceKm(place, location).toFixed(1)} km from you`
      : null,
    `On FarmCart since ${new Date(farm.createdAt).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}`,
  ].filter(Boolean);

  return (
    <>
      <title>{`${farm.name} · FarmCart`}</title>
      <Link href="/farmers" className={`${textLink} self-start`}>
        Back to farmers
      </Link>
      {farm.coverUrl ? (
        <ProductImage
          src={farm.coverUrl}
          alt=""
          className="h-52 w-full rounded-2xl"
        />
      ) : (
        <ProductImage
          src="/shop/overview-hero.jpg"
          alt=""
          className="h-40 w-full rounded-2xl"
        />
      )}
      <div className="flex flex-wrap items-center gap-5">
        {farm.photoUrl ? (
          <ProductImage
            src={farm.photoUrl}
            alt={`Farmer of ${farm.name}`}
            className="size-20 rounded-full"
          />
        ) : (
          <span
            aria-hidden
            className="flex size-20 items-center justify-center rounded-full bg-sand text-3xl font-bold"
          >
            {farm.name.charAt(0)}
          </span>
        )}
        <div className="flex min-w-0 flex-[1_1_300px] flex-col gap-1.5">
          <h1 className="text-3xl font-bold">{farm.name}</h1>
          <span className="text-muted-foreground">{facts.join(" · ")}</span>
        </div>
      </div>
      <div className="flex flex-wrap items-start gap-6">
        <section className="flex min-w-0 flex-[1_1_460px] flex-col gap-3">
          <h2 className={cardTitle}>About the farm</h2>
          <p className="whitespace-pre-line ">
            {farm.about ?? "This farmer has not written about the farm yet."}
          </p>
          <div className="flex flex-wrap gap-2">
            {sells.map((category) => (
              <span
                key={category.value}
                className={`rounded-full px-3 py-1 text-xs font-semibold ${category.tint}`}
              >
                {category.label}
              </span>
            ))}
          </div>
          {contact && (contact.phone || contact.address) && (
            <div className={`${card} flex flex-col gap-1`}>
              <strong>Contact, because you ordered here</strong>
              {contact.phone && <span>{contact.phone}</span>}
              {contact.address && <span>{contact.address}</span>}
            </div>
          )}
        </section>
        {location && (
          <aside className="flex min-w-0 flex-[1_1_320px] flex-col gap-2.5">
            <h2 className={cardTitle}>Where it is</h2>
            <FarmMap
              label={`Map of ${farm.name}`}
              className="h-75"
              center={location}
              zoom={location.exact ? 15 : 13}
              circle={location.exact ? undefined : location}
              markers={
                location.exact
                  ? [{ id: farm.id, label: farm.name, ...location }]
                  : []
              }
            />
            {!location.exact && (
              <p className="text-sm text-muted-foreground">
                Approximate area. You see the full address after you order.
              </p>
            )}
          </aside>
        )}
      </div>
      <section className="flex flex-col gap-3.5">
        <h2 className={cardTitle}>Products from this farm</h2>
        {farm.products.length === 0 ? (
          <Empty>No products listed right now.</Empty>
        ) : (
          <div className="grid grid-cols-[repeat(auto-fill,minmax(250px,1fr))] gap-4">
            {farm.products.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}
      </section>
    </>
  );
}
