import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";

// The cart is saved in the browser's storage, which Node does not have.
const storage = new Map();
globalThis.window = globalThis;
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => storage.delete(key),
};
const { cartChange, useCart } = await import("../src/lib/cart.ts");

const product = (changes = {}) => ({
  id: "p",
  name: "Banana",
  packSize: "12 pcs",
  price: 110,
  stock: 10,
  imageUrl: "/x.jpg",
  farmerId: "f",
  farmer: { id: "f", name: "Farm" },
  ...changes,
});

beforeEach(() => useCart.getState().clear());

const inCart = (quantity) => {
  useCart.getState().replace(product(), quantity);
  return useCart.getState().items[0];
};

test("nothing to tell when the product is the same", () => {
  assert.equal(cartChange(inCart(6), product()), null);
  assert.equal(cartChange(inCart(6), product({ stock: 6 })), null);
});

test("too little stock is told with the old and new quantity", () => {
  assert.deepEqual(cartChange(inCart(6), product({ stock: 2 })), {
    quantity: { from: 6, to: 2 },
  });
});

test("a new price is told, higher or lower", () => {
  assert.deepEqual(cartChange(inCart(1), product({ price: 125 })), {
    price: { from: 110, to: 125 },
  });
  assert.deepEqual(cartChange(inCart(1), product({ price: 90 })), {
    price: { from: 110, to: 90 },
  });
});

test("a different pack for the same price is told too", () => {
  assert.deepEqual(cartChange(inCart(1), product({ packSize: "6 pcs" })), {
    packSize: { from: "12 pcs", to: "6 pcs" },
  });
});

test("several changes are told together", () => {
  assert.deepEqual(cartChange(inCart(6), product({ stock: 2, price: 125 })), {
    quantity: { from: 6, to: 2 },
    price: { from: 110, to: 125 },
  });
});

test("the told quantity is the one the cart gets", () => {
  const item = inCart(6);
  const fresh = product({ stock: 2 });
  useCart.getState().refresh(fresh);
  assert.equal(
    useCart.getState().items[0].quantity,
    cartChange(item, fresh).quantity.to,
  );
});

test("what is typed at checkout stays until the cart is emptied", () => {
  inCart(1);
  useCart.getState().setTyped("phone", "0171");
  useCart.getState().setTyped("address", "House 1");
  assert.deepEqual(useCart.getState().typed, {
    phone: "0171",
    address: "House 1",
  });
  useCart.getState().clear(); // after an order, and at logout
  assert.deepEqual(useCart.getState().typed, {});
});

test("the phone and address are never written to the browser's storage", () => {
  inCart(1);
  useCart.getState().setTyped("phone", "01712345678");
  const saved = storage.get("farmcart-cart");
  assert.match(saved, /Banana/);
  assert.doesNotMatch(saved, /01712345678/);
});
