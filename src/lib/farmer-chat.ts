// The farmer chat's rules, kept free of React so they can be tested alone.
import type { Draft } from "./ai";
import type { UserEntry } from "./chat";
import type { OrderStatus } from "./orders";
import type { Product } from "./types";

/** A paid order as the farmer's chat first shows it. */
export type FarmerOrder = {
  id: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  customerName: string;
  items: {
    productId: string;
    name: string;
    packSize: string;
    price: number;
    quantity: number;
  }[];
};

/** A price or stock the farmer may save. Null means it stays. */
export type Change = {
  product: Product;
  price: number | null;
  stock: number | null;
};

export type Sales = { week: number; month: number; total: number };

export type FarmerReply = {
  message: string;
  orders: FarmerOrder[];
  changes: Change[];
  products: Product[];
  sales: Sales | null;
  suggestions: string[];
  left: number;
};

export type FarmerAnswer = Omit<FarmerReply, "left"> & {
  id: string;
  role: "assistant";
  /** What the farmer did with each change, by position. */
  done: Record<number, "saved" | "kept">;
};

/** A new product drafted from a photo. */
export type DraftEntry = {
  id: string;
  role: "draft";
  imageUrl: string;
  draft: Draft;
  /** The id of the product once it is saved. */
  saved: string | null;
};

export type FarmerEntry = UserEntry | FarmerAnswer | DraftEntry;

export type FarmerTurn = {
  role: "user" | "assistant";
  text: string;
  changes?: { productId: string; price?: number; stock?: number }[];
  orderIds?: string[];
};

// The server takes 11 turns: five earlier questions with answers, and the new one.
const EARLIER = 10;

/** What is sent with a new message. Photo cards are not part of the talk. */
export function toFarmerHistory(
  entries: FarmerEntry[],
  text: string,
): FarmerTurn[] {
  const talk = entries.filter(
    (entry): entry is UserEntry | FarmerAnswer => entry.role !== "draft",
  );
  const earlier = talk.slice(-EARLIER).map((entry): FarmerTurn => {
    if (entry.role === "user") return { role: "user", text: entry.text };
    const changes = entry.changes
      .slice(0, 5)
      .map(({ product, price, stock }) => ({
        productId: product.id,
        ...(price !== null && { price }),
        ...(stock !== null && { stock }),
      }));
    const orderIds = entry.orders.slice(0, 5).map((order) => order.id);
    return {
      role: "assistant",
      text: entry.message.trim().slice(0, 1000) || "Done",
      ...(changes.length > 0 && { changes }),
      ...(orderIds.length > 0 && { orderIds }),
    };
  });
  return [...earlier, { role: "user", text }];
}

/** True when the number being replaced is no longer what the card shows. */
export const changeIsStale = (change: Change, latest: Product) =>
  (change.price !== null && latest.price !== change.product.price) ||
  (change.stock !== null && latest.stock !== change.product.stock);

type Call = <T>(path: string, body?: unknown, method?: string) => Promise<T>;

/**
 * Saves a change, after reading the product again. Gives back the product when
 * it moved since the card was made (nothing saved), or null once it is saved.
 */
export async function saveChange(
  change: Change,
  call: Call,
): Promise<Product | null> {
  const path = `/products/${change.product.id}`;
  const { product } = await call<{ product: Product }>(path);
  if (changeIsStale(change, product)) return product;
  // The server writes only if the old numbers still hold.
  const body = {
    ...(change.price !== null && { price: change.price }),
    ...(change.stock !== null && { stock: change.stock }),
    expected: {
      ...(change.price !== null && { price: change.product.price }),
      ...(change.stock !== null && { stock: change.product.stock }),
    },
  };
  try {
    await call(path, body, "PATCH");
  } catch (error) {
    const { product: now } = await call<{ product: Product }>(path);
    if (changeIsStale(change, now)) return now;
    throw error;
  }
  return null;
}
