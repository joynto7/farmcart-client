import { create } from "zustand";
import type { Category, Product } from "./types";

export type Point = { latitude: number; longitude: number };
export type FarmLocation = Point & { exact: boolean };

export type FarmSummary = {
  id: string;
  name: string;
  area: string | null;
  photoUrl: string | null;
  location: FarmLocation | null;
  categories: Category[];
  productCount: number;
};

export type Farm = {
  id: string;
  name: string;
  area: string | null;
  about: string | null;
  photoUrl: string | null;
  coverUrl: string | null;
  createdAt: string;
  location: FarmLocation | null;
  contact: { phone: string | null; address: string | null } | null;
  products: Product[];
};

export const dhaka: Point = { latitude: 23.78, longitude: 90.4 };

/** Straight-line distance between two places (the haversine formula). */
export function distanceKm(from: Point, to: Point) {
  const rad = (degrees: number) => (degrees * Math.PI) / 180;
  const a =
    Math.sin(rad(to.latitude - from.latitude) / 2) ** 2 +
    Math.cos(rad(from.latitude)) *
      Math.cos(rad(to.latitude)) *
      Math.sin(rad(to.longitude - from.longitude) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(a));
}

export function browserLocation() {
  return new Promise<Point>((resolve, reject) => {
    const fail = () =>
      reject(new Error("Your location is not available. Allow it and retry"));
    if (!navigator.geolocation) return fail();
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => resolve(coords),
      fail,
      { timeout: 10_000 },
    );
  });
}

/** Where the visitor is. Kept in memory only, and never sent to our server. */
export const useMyPlace = create<{
  place: Point | null;
  setPlace: (place: Point | null) => void;
}>((set) => ({ place: null, setPlace: (place) => set({ place }) }));
