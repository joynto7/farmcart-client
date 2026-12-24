import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { api, orVisitor } from "../src/lib/api.ts";
import {
  checkoutTarget,
  orderActions,
  orderIsLost,
  orderMayExist,
  refreshBasket,
  toHistory,
  withQuantity,
} from "../src/lib/chat.ts";
import { useChat } from "../src/lib/chat-store.ts";

const product = (id, price, stock = 10) => ({ id, price, stock });
const basket = (...lines) => ({
  farmer: { id: "f", name: "Farm" },
  distanceKm: 1,
  items: lines.map(([p, quantity]) => ({ product: p, quantity })),
  total: lines.reduce((sum, [p, q]) => sum + p.price * q, 0),
  overBudget: false,
});
const mine = (id, text) => ({ id, role: "user", text });
const reply = (id, changes = {}) => ({
  id,
  role: "assistant",
  message: "ok",
  budget: null,
  baskets: [],
  orders: [],
  suggestions: [],
  checkout: false,
  checkoutIndex: null,
  placed: {},
  ...changes,
});

beforeEach(() => useChat.getState().clear());

test("history of a long chat starts and ends with the customer, within 11 turns", () => {
  const entries = [];
  for (let n = 0; n < 15; n++)
    entries.push(mine(`u${n}`, `q${n}`), reply(`a${n}`));
  const turns = toHistory(entries, "newest");
  assert.equal(turns.length, 11);
  assert.deepEqual(
    turns.map((t) => t.role),
    Array.from({ length: 11 }, (_, i) => (i % 2 ? "assistant" : "user")),
  );
  assert.equal(turns.at(-1).text, "newest");
  assert.equal(turns[0].text, "q10");
});

test("an answer carries what it showed, and is never empty or too long", () => {
  const shown = reply("a", {
    message: "  ",
    baskets: [basket([product("p1", 30), 2])],
  });
  const turns = toHistory(
    [
      mine("u", "hi"),
      shown,
      mine("u2", "x"),
      reply("a2", { message: "y".repeat(1500) }),
    ],
    "cheaper",
  );
  assert.deepEqual(turns[1].baskets, [[{ productId: "p1", quantity: 2 }]]);
  assert.ok(turns[1].text.length > 0);
  assert.equal(turns[3].text.length, 1000);
  assert.equal(turns[3].baskets, undefined);
});

test("changing a quantity stays within stock and updates the total", () => {
  const start = basket([product("p1", 30, 3), 2], [product("p2", 100), 1]);
  assert.equal(withQuantity(start, "p1", 0, null).items[0].quantity, 1);
  assert.equal(withQuantity(start, "p1", 9, null).items[0].quantity, 3);
  assert.equal(withQuantity(start, "p1", 9, null).total, 190);
  assert.equal(withQuantity(start, "p1", 3, 150).overBudget, true);
  assert.equal(withQuantity(start, "p1", 1, 150).overBudget, false);
  assert.equal(start.items[0].quantity, 2);
});

test("each order status offers the right buttons", () => {
  assert.deepEqual(orderActions("PENDING"), [
    "pay",
    "edit",
    "cancel",
    "details",
  ]);
  assert.deepEqual(orderActions("PAID"), ["details", "again"]);
  assert.deepEqual(orderActions("APPROVED"), ["details", "again"]);
  assert.deepEqual(orderActions("COMPLETED"), ["again", "details"]);
  assert.deepEqual(orderActions("CANCELLED"), ["again", "details"]);
});

test("clearing empties the chat, and a late answer is dropped", () => {
  const { generation } = useChat.getState();
  useChat.getState().add(generation, [mine("u", "hi"), reply("a")], 5);
  assert.equal(useChat.getState().entries.length, 2);
  assert.equal(useChat.getState().left, 5);
  useChat.getState().clear();
  useChat.getState().add(generation, [mine("u", "late"), reply("a")], 4);
  assert.deepEqual(useChat.getState().entries, []);
  assert.equal(useChat.getState().left, null);
});

test("another person on the same browser gets an empty chat", () => {
  useChat.getState().setOwner("one");
  useChat
    .getState()
    .add(useChat.getState().generation, [mine("u", "hi"), reply("a")], 5);
  useChat.getState().setOwner("one");
  assert.equal(useChat.getState().entries.length, 2);
  useChat.getState().setOwner("two");
  assert.deepEqual(useChat.getState().entries, []);
});

test("a placed order is remembered, so it cannot be placed twice", () => {
  const { generation, add, startCheckout, setPlaced } = useChat.getState();
  add(
    generation,
    [
      mine("u", "hi"),
      reply("a", { baskets: [basket([product("p1", 30), 1])] }),
    ],
    5,
  );
  startCheckout("a", 0);
  setPlaced("a", 0, "order-1");
  const entry = useChat.getState().entries[1];
  assert.equal(entry.checkoutIndex, 0);
  assert.equal(entry.placed[0], "order-1");
});

test("only one unfinished order form is open, and a placed order stays", () => {
  const { generation, add, startCheckout, setPlaced } = useChat.getState();
  const one = () => basket([product("p1", 30), 1]);
  add(
    generation,
    [reply("a", { baskets: [one()] }), reply("b", { baskets: [one()] })],
    5,
  );
  startCheckout("a", 0);
  startCheckout("b", 0);
  assert.deepEqual(
    useChat.getState().entries.map((e) => e.checkoutIndex),
    [null, 0],
  );
  setPlaced("b", 0, "order-2");
  startCheckout("a", 0);
  assert.equal(useChat.getState().entries[1].placed[0], "order-2");
});

test("checkout opens only when it is clear which basket is meant", () => {
  const one = () => basket([product("p1", 30), 1]);
  const three = [one(), one(), one()];
  // The reply itself names one basket.
  assert.equal(checkoutTarget([reply("a", { baskets: [one()] })]), "a");
  // "Order this" right after a single basket.
  assert.equal(
    checkoutTarget([reply("a", { baskets: [one()] }), reply("b")]),
    "a",
  );
  // Several to choose from: the customer presses the button on the card.
  assert.equal(checkoutTarget([reply("a", { baskets: three })]), null);
  assert.equal(
    checkoutTarget([reply("a", { baskets: three }), reply("b")]),
    null,
  );
  // An older basket further up is never picked.
  assert.equal(
    checkoutTarget([reply("a", { baskets: [one()] }), reply("b"), reply("c")]),
    null,
  );
});

test("a basket is brought up to today's price and stock before ordering", () => {
  const start = basket([product("p1", 30), 2], [product("p2", 40), 1]);
  assert.equal(
    refreshBasket(start, [product("p1", 30), product("p2", 40)], 90),
    start,
  );
  const next = refreshBasket(start, [product("p1", 50, 1)], 90);
  assert.equal(next.items[0].quantity, 1);
  assert.equal(next.total, 90);
  assert.equal(next.overBudget, false);
  assert.equal(refreshBasket(start, [product("p1", 50)], 90).overBudget, true);
});

test("an order may exist when the answer to placing it was lost", () => {
  assert.equal(orderMayExist(undefined), true);
  assert.equal(orderMayExist(502), true);
  assert.equal(orderMayExist(409), false);
  assert.equal(orderMayExist(400), false);
});

test("an order card stays through a failed refresh, unless the order is gone", () => {
  assert.equal(orderIsLost(true, undefined), false);
  assert.equal(orderIsLost(true, 500), false);
  assert.equal(orderIsLost(true, 404), true);
  assert.equal(orderIsLost(false, undefined), true);
});

test("only a refused login makes someone a visitor", async () => {
  const realFetch = globalThis.fetch;
  const failWith = async (status) => {
    globalThis.fetch = async () =>
      new Response(JSON.stringify({ message: "no" }), { status });
    return api("/auth/me").catch((error) => error);
  };
  try {
    assert.equal((await failWith(429)).status, 429);
    assert.equal(orVisitor(await failWith(401)), null);
    assert.equal(orVisitor(await failWith(403)), null);
    for (const status of [429, 500]) {
      const error = await failWith(status);
      assert.throws(() => orVisitor(error), error);
    }
    assert.throws(() => orVisitor(new TypeError("fetch failed")), TypeError);
  } finally {
    globalThis.fetch = realFetch;
  }
});
