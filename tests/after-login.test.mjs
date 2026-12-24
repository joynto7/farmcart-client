import assert from "node:assert/strict";
import { test } from "node:test";
import { afterLogin, safePath, withNext } from "../src/lib/after-login.ts";

test("a page of this site is kept, with its search words", () => {
  for (const path of [
    "/products/123",
    "/products?search=mango&stock=in",
    "/dashboard/customer/orders/9?payment=success",
  ])
    assert.equal(safePath(path), path);
});

test("an address that leaves this site is refused", () => {
  for (const path of [
    "https://evil.example",
    "//evil.example",
    "/\\evil.example",
    "/\t/evil.example",
    "/.//evil.example",
    "javascript:alert(1)",
    "products",
    "//",
    "",
    undefined,
    ["/products", "/farmers"],
  ])
    assert.equal(safePath(path), null, String(path));
});

test("the front page, login and register are not pages to go back to", () => {
  assert.equal(safePath("/"), null);
  assert.equal(safePath("/login"), null);
  assert.equal(safePath("/register?role=FARMER"), null);
});

test("after login you return to the page you came from", () => {
  assert.equal(afterLogin("/products/1", "CUSTOMER", true), "/products/1");
  assert.equal(
    afterLogin("/dashboard/customer/orders/9", "CUSTOMER", false),
    "/dashboard/customer/orders/9",
  );
});

test("a dashboard of another kind of account is not opened", () => {
  assert.equal(
    afterLogin("/dashboard/customer/cart", "FARMER", false),
    "/dashboard/farmer",
  );
});

test("without a page: a filled cart first, else your dashboard", () => {
  assert.equal(afterLogin(null, "CUSTOMER", true), "/dashboard/customer/cart");
  assert.equal(afterLogin(null, "CUSTOMER", false), "/dashboard/customer");
  assert.equal(afterLogin(null, "FARMER", true), "/dashboard/farmer");
  assert.equal(
    afterLogin("//evil.example", "ADMIN", false),
    "/dashboard/admin",
  );
});

test("the page is carried in the link", () => {
  const link = withNext("/register?role=FARMER", "/products?search=a&page=2");
  const query = new URL(link, "http://x").searchParams;
  assert.equal(query.get("role"), "FARMER");
  assert.equal(query.get("next"), "/products?search=a&page=2");
  assert.equal(withNext("/login", null), "/login");
});
