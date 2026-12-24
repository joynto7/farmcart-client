import assert from "node:assert/strict";
import { test } from "node:test";
import { farmSales, noticeIsTrue } from "../src/lib/orders.ts";

const order = (status, ...payments) => ({
  status,
  payments: payments.map((payment) => ({ status: payment })),
});

test("“Payment received” needs a paid order", () => {
  for (const status of ["PAID", "APPROVED", "COMPLETED"])
    assert.equal(noticeIsTrue("success", order(status, "PAID")), true, status);
  assert.equal(noticeIsTrue("success", order("PENDING", "PENDING")), false);
  assert.equal(noticeIsTrue("success", order("CANCELLED", "PAID")), false);
});

test("the refund message needs a payment that is marked for a refund", () => {
  assert.equal(
    noticeIsTrue("refund", order("CANCELLED", "FAILED", "REFUND_DUE")),
    true,
  );
  assert.equal(noticeIsTrue("refund", order("PENDING", "PENDING")), false);
});

test("“try again” only fits an order that still waits for payment", () => {
  for (const result of ["failed", "cancelled"]) {
    assert.equal(noticeIsTrue(result, order("PENDING", "FAILED")), true);
    assert.equal(noticeIsTrue(result, order("PAID", "FAILED", "PAID")), false);
  }
});

test("without an order, nothing is said about received money", () => {
  assert.equal(noticeIsTrue("success", undefined), false);
  assert.equal(noticeIsTrue("refund", undefined), false);
  assert.equal(noticeIsTrue("failed", undefined), true);
  assert.equal(noticeIsTrue("error", undefined), true);
});

test("an unknown or missing result shows nothing", () => {
  assert.equal(noticeIsTrue("hello", order("PAID", "PAID")), false);
  assert.equal(noticeIsTrue(null, order("PAID", "PAID")), false);
});

test("farm sales count real orders and leave out cancelled ones", () => {
  const sale = (status, ...quantities) => ({
    status,
    items: quantities.map((quantity) => ({ quantity })),
  });
  assert.deepEqual(
    farmSales([
      sale("PAID", 2),
      sale("APPROVED", 1, 3),
      sale("COMPLETED", 4),
      sale("COMPLETED", 1),
      sale("CANCELLED", 50),
    ]),
    { packs: 11, completed: 2 },
  );
  assert.deepEqual(farmSales([]), { packs: 0, completed: 0 });
});
