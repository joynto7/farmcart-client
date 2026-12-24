// The chat's rules, kept free of React so they can be tested alone.
import type { Basket } from "./ai";
import type { OrderStatus } from "./orders";
import type { Product } from "./types";

/** An order as the chat shows it. It never holds a phone or an address. */
export type ChatOrder = {
  id: string;
  status: OrderStatus;
  totalAmount: number;
  createdAt: string;
  farmer: { id: string; name: string };
  items: {
    productId: string;
    name: string;
    packSize: string;
    price: number;
    quantity: number;
  }[];
};

export type ChatReply = {
  message: string;
  budget: number | null;
  baskets: Basket[];
  orders: ChatOrder[];
  suggestions: string[];
  checkout: boolean;
  left: number;
};

export type UserEntry = { id: string; role: "user"; text: string };
export type AnswerEntry = Omit<ChatReply, "left"> & {
  id: string;
  role: "assistant";
  /** The basket being ordered, once the customer asks for it. */
  checkoutIndex: number | null;
  /** Orders already placed from this answer, by basket position. */
  placed: Record<number, string>;
};
export type Entry = UserEntry | AnswerEntry;

export type Turn = {
  role: "user" | "assistant";
  text: string;
  baskets?: { productId: string; quantity: number }[][];
};

// The server takes 11 turns: five earlier questions with answers, and the new one.
const EARLIER = 10;

/** What is sent with a new message. */
export function toHistory(entries: Entry[], text: string): Turn[] {
  const earlier = entries.slice(-EARLIER).map((entry): Turn => {
    if (entry.role === "user") return { role: "user", text: entry.text };
    const baskets = entry.baskets.slice(0, 3).map((basket) =>
      basket.items.slice(0, 30).map(({ product, quantity }) => ({
        productId: product.id,
        quantity,
      })),
    );
    return {
      role: "assistant",
      text: entry.message.trim().slice(0, 1000) || "Done",
      ...(baskets.length > 0 && { baskets }),
    };
  });
  return [...earlier, { role: "user", text }];
}

export function withQuantity(
  basket: Basket,
  productId: string,
  quantity: number,
  budget: number | null,
): Basket {
  const items = basket.items.map((item) =>
    item.product.id === productId
      ? {
          ...item,
          quantity: Math.max(1, Math.min(quantity, item.product.stock, 100)),
        }
      : item,
  );
  return priced(basket, items, budget);
}

/** The same basket with its total worked out again. */
function priced(
  basket: Basket,
  items: Basket["items"],
  budget: number | null,
): Basket {
  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0,
  );
  return {
    ...basket,
    items,
    total,
    overBudget: budget !== null && total > budget,
  };
}

export type OrderAction = "pay" | "edit" | "cancel" | "again" | "details";

export function orderActions(status: OrderStatus): OrderAction[] {
  if (status === "PENDING") return ["pay", "edit", "cancel", "details"];
  if (status === "PAID" || status === "APPROVED") return ["details", "again"];
  return ["again", "details"];
}

/**
 * The basket at today's price and stock, read just before ordering. It is the
 * same object when nothing changed.
 */
export function refreshBasket(
  basket: Basket,
  latest: Product[],
  budget: number | null,
): Basket {
  let changed = false;
  const items = basket.items.map((item) => {
    const product = latest.find((found) => found.id === item.product.id);
    if (!product) return item;
    // A sold out line keeps one, so the shop can say it is sold out.
    const quantity = Math.max(1, Math.min(item.quantity, product.stock, 100));
    if (
      product.price === item.product.price &&
      product.stock === item.product.stock &&
      quantity === item.quantity
    )
      return item;
    changed = true;
    return { product, quantity };
  });
  return changed ? priced(basket, items, budget) : basket;
}

/**
 * The answer whose basket "order it" means, when it is clear: the new answer
 * names one basket, or names none right after an answer with one.
 */
export function checkoutTarget(entries: Entry[]): string | null {
  const answers = entries.filter(
    (entry): entry is AnswerEntry => entry.role === "assistant",
  );
  const [before, latest] = [answers.at(-2), answers.at(-1)];
  const meant = latest?.baskets.length ? latest : before;
  return meant?.baskets.length === 1 ? meant.id : null;
}

/** No clear refusal from the shop, so the order may have been placed. */
export const orderMayExist = (status: number | undefined) =>
  status === undefined || status >= 500;

/** Whether an order card has nothing left to show after a failed load. */
export const orderIsLost = (hasCopy: boolean, status: number | undefined) =>
  !hasCopy || status === 404;
