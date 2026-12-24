"use client";

import "leaflet/dist/leaflet.css";
import type { LayerGroup, Map as LeafletMap } from "leaflet";
import { LocateFixed } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Point } from "@/lib/farm";

const pin = `<svg width="30" height="42" viewBox="-14 -41 28 42"><path d="M0 0C-2-10-13-16-13-27a13 13 0 0 1 26 0C13-16 2-10 0 0z" fill="#EA4335" stroke="#B31412"/><circle cy="-27" r="4.5" fill="#B31412"/></svg>`;

const leafPin = `<span style="display:flex;width:28px;height:28px;align-items:center;justify-content:center;border-radius:50%;background:#1f6b3a;border:3px solid #fff;box-shadow:0 1px 5px #0005"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2.5"><path d="M11 20A7 7 0 0 1 9.800 6.100C15.500 5 17 4.480 19 2c1 2 2 4.180 2 8 0 5.500-4.780 10-10 10z"/><path d="M2 21c0-3 1.850-5.360 5.080-6"/></svg></span>`;
const herePin = `<svg width="34" height="47" viewBox="-14 -41 28 42"><path d="M0 0C-2-10-13-16-13-27a13 13 0 0 1 26 0C13-16 2-10 0 0z" fill="#12351f" stroke="#fff"/><circle cy="-27" r="4.5" fill="#fff"/></svg>`;

export type Marker = Point & { id: string; label: string };

/** An OpenStreetMap map. Leaflet needs the browser, so it loads after render. */
export function FarmMap({
  center,
  zoom = 12,
  markers = [],
  you,
  circle,
  onPick,
  onSelect,
  fit,
  leaf,
  radiusKm,
  showLabels,
  onSearchArea,
  label,
  className,
}: {
  center: Point;
  zoom?: number;
  markers?: Marker[];
  you?: Point | null;
  circle?: Point;
  /** Lets the person click the map or drag the pin. */
  onPick?: (point: Point) => void;
  onSelect?: (id: string) => void;
  /** Zoom so that every marker is in view, instead of using the center. */
  fit?: boolean;
  /** Green round farm markers, and a dark pin for "you". */
  leaf?: boolean;
  /** Draws a circle of this size around "you". */
  radiusKm?: number;
  /** Keeps every marker's label on the map. */
  showLabels?: boolean;
  /** Shows a button that hands back the middle of the map. */
  onSearchArea?: (point: Point) => void;
  label: string;
  className: string;
}) {
  const box = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState<{
    map: LeafletMap;
    layer: LayerGroup;
    leaflet: typeof import("leaflet");
  } | null>(null);
  const actions = useRef({ onPick, onSelect });
  useEffect(() => {
    actions.current = { onPick, onSelect };
  });

  useEffect(() => {
    let map: LeafletMap | undefined;
    let closed = false;
    import("leaflet").then((leaflet) => {
      if (closed || !box.current) return;
      map = leaflet.map(box.current, { scrollWheelZoom: false });
      map.setView([23.78, 90.4], 11);
      leaflet
        .tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
          maxZoom: 19,
          attribution:
            '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        })
        .addTo(map);
      map.on("click", ({ latlng }) =>
        actions.current.onPick?.({
          latitude: latlng.lat,
          longitude: latlng.lng,
        }),
      );
      setReady({ map, layer: leaflet.layerGroup().addTo(map), leaflet });
    });
    return () => {
      closed = true;
      map?.remove();
      setReady(null);
    };
  }, []);

  const { latitude, longitude } = center;
  // A text value, so the view only moves when the places really change.
  const places = fit
    ? JSON.stringify(
        [...markers, ...(you ? [you] : [])].map((point) => [
          point.latitude,
          point.longitude,
        ]),
      )
    : "[]";
  useEffect(() => {
    const points: [number, number][] = JSON.parse(places);
    if (you && radiusKm)
      ready?.map.fitBounds(
        ready.leaflet
          .latLng(you.latitude, you.longitude)
          .toBounds(radiusKm * 2000),
      );
    else if (points.length > 1)
      ready?.map.fitBounds(points, { padding: [40, 40], maxZoom: 13 });
    else ready?.map.setView([latitude, longitude], zoom);
  }, [ready, places, latitude, longitude, zoom, you, radiusKm]);

  useEffect(() => {
    if (!ready) return;
    const { layer, leaflet } = ready;
    layer.clearLayers();
    const icon = leaflet.divIcon({
      html: leaf ? leafPin : pin,
      className: "",
      iconSize: leaf ? [28, 28] : [30, 42],
      iconAnchor: leaf ? [14, 14] : [15, 42],
    });
    if (circle)
      leaflet
        .circle([circle.latitude, circle.longitude], { radius: 900 })
        .addTo(layer);
    if (you && radiusKm)
      leaflet
        .circle([you.latitude, you.longitude], {
          radius: radiusKm * 1000,
          color: "#1f6b3a",
          weight: 1,
          fillOpacity: 0.15,
        })
        .addTo(layer);
    if (you && leaf)
      leaflet
        .marker([you.latitude, you.longitude], {
          icon: leaflet.divIcon({
            html: herePin,
            className: "",
            iconSize: [34, 47],
            iconAnchor: [17, 47],
          }),
          alt: "Your location",
          zIndexOffset: 1000,
        })
        .addTo(layer);
    else if (you)
      leaflet
        .circleMarker([you.latitude, you.longitude], {
          radius: 8,
          color: "#fff",
          fillColor: "#4285F4",
          fillOpacity: 1,
        })
        .addTo(layer);
    for (const marker of markers) {
      const item = leaflet
        .marker([marker.latitude, marker.longitude], {
          icon,
          title: marker.label,
          alt: marker.label,
          draggable: Boolean(actions.current.onPick),
        })
        .addTo(layer);
      if (showLabels) {
        // A text node, never a string: Leaflet would read a farm's name as HTML.
        const name = document.createElement("span");
        name.textContent = marker.label;
        item.bindTooltip(name, {
          permanent: true,
          direction: "top",
          offset: [0, -14],
        });
      }
      item.on("click", () => actions.current.onSelect?.(marker.id));
      item.on("dragend", () => {
        const { lat, lng } = item.getLatLng();
        actions.current.onPick?.({ latitude: lat, longitude: lng });
      });
    }
  }, [ready, markers, you, circle, leaf, radiusKm, showLabels]);

  return (
    <section
      aria-label={label}
      className={`relative isolate overflow-hidden rounded-2xl border bg-muted ${className}`}
    >
      <div ref={box} className="size-full" />
      {onSearchArea && (
        <button
          type="button"
          className="absolute right-3 top-3.5 z-[1000] flex h-11 items-center gap-2 rounded-lg bg-card px-4 text-sm font-semibold shadow-md"
          onClick={() => {
            const middle = ready?.map.getCenter();
            if (middle)
              onSearchArea({ latitude: middle.lat, longitude: middle.lng });
          }}
        >
          <LocateFixed className="size-4" aria-hidden /> Search this area
        </button>
      )}
    </section>
  );
}
