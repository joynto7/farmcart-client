import assert from "node:assert/strict";
import { test } from "node:test";
import { startingDelivery } from "../src/lib/delivery.ts";

const profile = { phone: "01711111111", address: "Profile House, Dhaka" };
const lastOrder = { phone: "01822222222", address: "Order House, Sylhet" };
const none = { phone: null, address: null };

test("checkout starts with the profile", () => {
  assert.deepEqual(startingDelivery({}, profile, lastOrder), profile);
});

test("an empty profile falls back to the last order", () => {
  assert.deepEqual(startingDelivery({}, none, lastOrder), lastOrder);
});

test("each field is chosen on its own", () => {
  assert.deepEqual(
    startingDelivery({}, { phone: "01711111111", address: null }, lastOrder),
    { phone: "01711111111", address: "Order House, Sylhet" },
  );
});

test("a saved value that checkout would refuse is skipped", () => {
  assert.deepEqual(
    startingDelivery({}, { phone: "01012345678", address: "Dhaka" }, lastOrder),
    lastOrder,
  );
});

test("what the customer typed comes first, even half finished", () => {
  assert.deepEqual(startingDelivery({ phone: "0199" }, profile, lastOrder), {
    phone: "0199",
    address: "Profile House, Dhaka",
  });
});

test("with nothing saved both fields are empty", () => {
  assert.deepEqual(startingDelivery({}), { phone: "", address: "" });
});
