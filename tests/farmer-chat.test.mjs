import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import {
  changeIsStale,
  saveChange,
  toFarmerHistory,
} from "../src/lib/farmer-chat.ts";
import { useFarmerChat } from "../src/lib/farmer-chat-store.ts";

const product = { id: "p", price: 80, stock: 4 };
const mine = (id, text) => ({ id, role: "user", text });
const answer = (id, changes = {}) => ({
  id,
  role: "assistant",
  message: "ok",
  orders: [],
  changes: [],
  products: [],
  sales: null,
  suggestions: [],
  done: {},
  ...changes,
});
const photo = (id) => ({ id, role: "draft", imageUrl: "/x.jpg", saved: null });

beforeEach(() => useFarmerChat.getState().clear());

test("farmer history skips photo cards and still alternates", () => {
  const entries = [];
  for (let n = 0; n < 15; n++)
    entries.push(mine(`u${n}`, `q${n}`), answer(`a${n}`), photo(`d${n}`));
  const turns = toFarmerHistory(entries, "newest");
  assert.equal(turns.length, 11);
  assert.deepEqual(
    turns.map((t) => t.role),
    Array.from({ length: 11 }, (_, i) => (i % 2 ? "assistant" : "user")),
  );
  assert.equal(turns.at(-1).text, "newest");
});

test("an answer carries what it offered, for the next message", () => {
  const offered = answer("a", {
    message: "   ",
    changes: [
      { product, price: 90, stock: null },
      { product: { ...product, id: "q" }, price: null, stock: 14 },
    ],
    orders: [{ id: "o1" }],
  });
  const [, sent] = toFarmerHistory([mine("u", "90"), offered], "95");
  assert.deepEqual(sent, {
    role: "assistant",
    text: "Done",
    changes: [
      { productId: "p", price: 90 },
      { productId: "q", stock: 14 },
    ],
    orderIds: ["o1"],
  });
});

test("a change is stale only when the number it replaces has moved", () => {
  const price = { product, price: 90, stock: null };
  const stock = { product, price: null, stock: 14 };
  assert.equal(changeIsStale(price, { ...product, stock: 1 }), false);
  assert.equal(changeIsStale(price, { ...product, price: 85 }), true);
  assert.equal(changeIsStale(stock, { ...product, price: 85 }), false);
  assert.equal(changeIsStale(stock, { ...product, stock: 1 }), true);
});

test("the next person on this browser sees no farmer chat", () => {
  const chat = () => useFarmerChat.getState();
  chat().setOwner("karim");
  chat().add(chat().generation, [mine("u", "orders")], 19);
  chat().setOwner("karim");
  assert.equal(chat().entries.length, 1);
  const before = chat().generation;
  chat().setOwner("rahim");
  assert.deepEqual(chat().entries, []);
  assert.equal(chat().left, null);
  // An answer still on its way for Karim is dropped.
  chat().add(before, [mine("late", "x")], 1);
  assert.deepEqual(chat().entries, []);
});

test("a card can be marked, and a photo entry keeps the message count", () => {
  const chat = () => useFarmerChat.getState();
  chat().add(chat().generation, [answer("a")], 7);
  chat().add(chat().generation, [photo("d")]);
  assert.equal(chat().left, 7);
  chat().updateEntry("d", (entry) => ({ ...entry, saved: "new-id" }));
  assert.equal(chat().entries[1].saved, "new-id");
});

// A pretend API that says what the shop holds now, and remembers what was saved.
const shop = (now) => {
  const saved = [];
  const call = async (path, body, method) => {
    if (body === undefined) return { product: now };
    saved.push([method, path, body]);
    return {};
  };
  return { call, saved };
};

test("a sale since the card was made is not written over", async () => {
  const now = { ...product, stock: 1 };
  const { call, saved } = shop(now);
  const stale = await saveChange({ product, price: null, stock: 14 }, call);
  assert.deepEqual(stale, now);
  assert.deepEqual(saved, []);
});

test("saving sends only the number that changes", async () => {
  const { call, saved } = shop({ ...product, stock: 1 });
  assert.equal(
    await saveChange({ product, price: 90, stock: null }, call),
    null,
  );
  assert.deepEqual(saved, [
    ["PATCH", "/products/p", { price: 90, expected: { price: 80 } }],
  ]);
});

test("a sale in the moment of saving gives back the new numbers", async () => {
  let held = product;
  const call = async (_path, body) => {
    if (body === undefined) return { product: held };
    // The sale lands after the first look, so the server says no.
    held = { ...product, stock: 3 };
    throw new Error("This product has changed");
  };
  const change = { product, price: null, stock: 14 };
  assert.deepEqual(await saveChange(change, call), { ...product, stock: 3 });
});

test("a save that fails for another reason still fails", async () => {
  const call = async (_path, body) => {
    if (body === undefined) return { product };
    throw new Error("Server is down");
  };
  await assert.rejects(
    saveChange({ product, price: 90, stock: null }, call),
    /Server is down/,
  );
});
