import { connection } from "next/server";
import type { FarmSummary } from "./farm";
import type { Product, ProductList } from "./types";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

async function get(path: string) {
  await connection(); // stock and prices change, so never prerender them
  return fetch(`${API_URL}/api${path}`, { cache: "no-store" }).catch(
    () => null,
  );
}

/** Returns null when the API cannot be reached or rejects the query. */
export async function getProducts(
  query: URLSearchParams,
): Promise<ProductList | null> {
  const response = await get(`/products?${query}`);
  return response?.ok ? response.json() : null;
}

export async function getFarmers(): Promise<FarmSummary[]> {
  const response = await get("/farmers");
  return response?.ok ? (await response.json()).farmers : [];
}

/** "missing" for an unknown or malformed id, null when the API is down. */
export async function getProduct(
  id: string,
): Promise<Product | "missing" | null> {
  const response = await get(`/products/${encodeURIComponent(id)}`);
  if (response?.status === 404 || response?.status === 400) return "missing";
  return response?.ok ? (await response.json()).product : null;
}
