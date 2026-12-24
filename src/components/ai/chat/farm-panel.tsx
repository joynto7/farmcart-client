"use client";

import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { FarmMap } from "@/components/farm/map";
import {
  Sheet,
  SheetContent,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import type { Basket } from "@/lib/ai";
import { api } from "@/lib/api";
import { dhaka, type FarmSummary, type Point } from "@/lib/farm";
import { taka } from "@/lib/types";
import { outline, panel } from "./look";

/** The farms of these baskets, with their public places. */
function useFarms(baskets: Basket[]) {
  const farms = useQuery({
    queryKey: ["farmers"],
    queryFn: () =>
      api<{ farmers: FarmSummary[] }>("/farmers").then((data) => data.farmers),
  }).data;
  return useMemo(
    () =>
      baskets.map((basket) => ({
        basket,
        farm: farms?.find((farm) => farm.id === basket.farmer.id),
      })),
    [baskets, farms],
  );
}

type Rows = ReturnType<typeof useFarms>;

function useMarkers(rows: Rows) {
  return useMemo(
    () =>
      rows.flatMap(({ basket, farm }) =>
        farm?.location
          ? [
              {
                ...farm.location,
                id: farm.id,
                label: `${farm.name}, ${taka(basket.total)}`,
              },
            ]
          : [],
      ),
    [rows],
  );
}

function Places({
  rows,
  place,
  className,
  small = false,
}: {
  rows: Rows;
  place: Point | null;
  className: string;
  /** Too small for names over the pins. */
  small?: boolean;
}) {
  const markers = useMarkers(rows);
  if (markers.length === 0)
    return (
      <p className="p-3 text-xs text-muted-foreground">
        This farm has not set its place on the map yet.
      </p>
    );
  return (
    <FarmMap
      center={markers[0] ?? dhaka}
      markers={markers}
      you={place}
      fit
      leaf
      showLabels={!small}
      label="Map of where to find it"
      className={className}
    />
  );
}

function FarmRows({ rows }: { rows: Rows }) {
  return (
    <ul className="flex flex-col gap-2">
      {rows.map(({ basket, farm }) => (
        <li
          key={`${basket.farmer.id}-${basket.items.map((item) => item.product.id).join()}`}
          className="flex flex-col rounded-2xl border bg-card px-3 py-2"
        >
          <span className="flex justify-between gap-2 text-sm font-bold">
            {basket.farmer.name}
            <span>{taka(basket.total)}</span>
          </span>
          <span className="text-xs text-muted-foreground">
            {[
              farm?.area,
              basket.distanceKm !== null && `${basket.distanceKm} km away`,
            ]
              .filter(Boolean)
              .join(", ")}
          </span>
          {farm?.location && (
            <a
              href={`https://www.openstreetmap.org/directions?to=${farm.location.latitude}%2C${farm.location.longitude}`}
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center self-start text-sm font-semibold text-primary underline"
            >
              {farm.location.exact ? "Directions" : "Directions to the area"}
            </a>
          )}
        </li>
      ))}
    </ul>
  );
}

/** The right-hand column on a computer. */
export function FarmColumn({
  baskets,
  place,
}: {
  baskets: Basket[];
  place: Point | null;
}) {
  const rows = useFarms(baskets);
  return (
    <aside
      aria-label="Where to find it"
      className="flex w-95 shrink-0 flex-col gap-2.5 overflow-y-auto border-l bg-card p-3"
    >
      <h2 className="text-sm font-bold">Where to find it</h2>
      <Places rows={rows} place={place} className="h-72 shrink-0" />
      <FarmRows rows={rows} />
    </aside>
  );
}

/** A small map inside the newest answer on a phone. */
export function FarmStrip({
  baskets,
  place,
}: {
  baskets: Basket[];
  place: Point | null;
}) {
  const rows = useFarms(baskets);
  const [open, setOpen] = useState(false);
  return (
    <div className={panel}>
      {/* Not two live maps at once: the small one steps aside. */}
      {!open && (
        <Places
          rows={rows}
          place={place}
          className="h-30 rounded-none!"
          small
        />
      )}
      <div className="flex items-center justify-between gap-2 py-1 pl-3 pr-1.5">
        <span className="truncate text-xs">
          {baskets.length > 1
            ? `${baskets.length} farms`
            : baskets[0]?.farmer.name}
        </span>
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger className={outline}>Open map</SheetTrigger>
          <SheetContent
            side="bottom"
            className={`max-h-[90dvh] gap-2 overflow-y-auto rounded-t-3xl bg-background! p-3 text-foreground!`}
          >
            <SheetTitle className="pr-10 text-sm font-bold">
              Where to find it
            </SheetTitle>
            <Places rows={rows} place={place} className="h-[50dvh] shrink-0" />
            <FarmRows rows={rows} />
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
