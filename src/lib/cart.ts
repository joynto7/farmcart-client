import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { Delivery } from "./delivery";
import type { Product } from "./types";

// The API has no cart, so it lives in this browser until checkout.
export type CartItem = Pick<
  Product,
  "name" | "packSize" | "price" | "imageUrl" | "stock" | "farmerId"
> & {
  productId: string;
  farmerName: string;
  quantity: number;
};

export const MAX_LINES = 30;
export const maxQuantity = (stock: number) => Math.min(stock, 100);

type Cart = {
  items: CartItem[];
  /** Phone and address typed at checkout. Kept in memory only. */
  typed: Partial<Delivery>;
  setTyped: (name: keyof Delivery, value: string) => void;
  add: (product: Product, quantity: number) => void;
  /** Empties the cart first. Used when switching to another farmer. */
  replace: (product: Product, quantity: number) => void;
  /** Adds several products of one farmer, emptying the cart first if asked. */
  addBasket: (
    lines: { product: Product; quantity: number }[],
    replace: boolean,
  ) => void;
  setQuantity: (productId: string, quantity: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  /** Takes the latest price and stock from the API. */
  refresh: (product: Product) => void;
};

function toItem(product: Product, quantity: number): CartItem {
  const { id, name, packSize, price, imageUrl, stock, farmerId, farmer } =
    product;
  return {
    productId: id,
    name,
    packSize,
    price,
    imageUrl,
    stock,
    farmerId,
    farmerName: farmer.name,
    quantity,
  };
}

type Change<T> = { from: T; to: T };
export type CartChange = {
  quantity?: Change<number>;
  price?: Change<number>;
  packSize?: Change<string>;
};

/** What the shop changed since this was put in the cart, or null. */
export function cartChange(
  item: CartItem,
  product: Product,
): CartChange | null {
  const change: CartChange = {};
  const left = maxQuantity(product.stock);
  if (item.quantity > left) change.quantity = { from: item.quantity, to: left };
  if (item.price !== product.price)
    change.price = { from: item.price, to: product.price };
  if (item.packSize !== product.packSize)
    change.packSize = { from: item.packSize, to: product.packSize };
  return Object.keys(change).length ? change : null;
}

export const useCart = create<Cart>()(
  persist(
    (set) => ({
      items: [],
      typed: {},
      setTyped: (name, value) =>
        set(({ typed }) => ({ typed: { ...typed, [name]: value } })),
      add: (product, quantity) =>
        set(({ items }) => {
          const current =
            items.find((item) => item.productId === product.id)?.quantity ?? 0;
          const item = toItem(
            product,
            Math.min(current + quantity, maxQuantity(product.stock)),
          );
          return {
            items: current
              ? items.map((old) => (old.productId === product.id ? item : old))
              : [...items, item],
          };
        }),
      replace: (product, quantity) =>
        set({
          items: [
            toItem(product, Math.min(quantity, maxQuantity(product.stock))),
          ],
        }),
      addBasket: (lines, replace) =>
        set(({ items }) => {
          const next = new Map(
            (replace ? [] : items).map((item) => [item.productId, item]),
          );
          for (const { product, quantity } of lines) {
            const old = next.get(product.id)?.quantity ?? 0;
            if (!old && next.size >= MAX_LINES) continue;
            // The bigger of the two, so pressing twice does not double it.
            next.set(
              product.id,
              toItem(
                product,
                Math.min(Math.max(old, quantity), maxQuantity(product.stock)),
              ),
            );
          }
          return { items: [...next.values()] };
        }),
      setQuantity: (productId, quantity) =>
        set(({ items }) => ({
          items: items.map((item) =>
            item.productId === productId ? { ...item, quantity } : item,
          ),
        })),
      remove: (productId) =>
        set(({ items }) => ({
          items: items.filter((item) => item.productId !== productId),
        })),
      clear: () => set({ items: [], typed: {} }),
      refresh: (product) =>
        set(({ items }) => ({
          items: items.map((item) =>
            item.productId === product.id
              ? toItem(
                  product,
                  Math.max(
                    1,
                    Math.min(item.quantity, maxQuantity(product.stock)),
                  ),
                )
              : item,
          ),
        })),
    }),
    {
      name: "farmcart-cart",
      skipHydration: true,
      partialize: ({ items }) => ({ items }),
    },
  ),
);
