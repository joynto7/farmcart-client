import { api } from "./api";
import type { Order, OrderList } from "./orders";
import type { Product, ProductList } from "./types";

/** Reads every page of a list, so that totals cover everything. */
async function allPages<Page extends { totalPages: number }>(path: string) {
  const first = await api<Page>(`${path}?page=1&limit=50`);
  const rest = await Promise.all(
    Array.from({ length: Math.max(first.totalPages - 1, 0) }, (_, index) =>
      api<Page>(`${path}?page=${index + 2}&limit=50`),
    ),
  );
  return [first, ...rest];
}

export async function getAllMyProducts(): Promise<Product[]> {
  const pages = await allPages<ProductList>("/products/mine");
  return pages.flatMap((page) => page.products);
}

export async function getAllMyOrders(): Promise<Order[]> {
  const pages = await allPages<OrderList>("/orders");
  return pages.flatMap((page) => page.orders);
}
