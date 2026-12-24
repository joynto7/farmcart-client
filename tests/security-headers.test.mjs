import assert from "node:assert/strict";
import { test } from "node:test";

/** Reads next.config.ts again with other settings, as a build would. */
async function headersWith(settings) {
  const before = { ...process.env };
  Object.assign(process.env, settings);
  const { default: config } = await import(
    `../next.config.ts?${new URLSearchParams(settings)}`
  );
  process.env = before;
  const [rule] = (await config.headers?.()) ?? [];
  return {
    config,
    source: rule?.source,
    ...Object.fromEntries(rule?.headers.map((h) => [h.key, h.value]) ?? []),
  };
}

test("every page gets the security headers", async () => {
  const page = await headersWith({ NODE_ENV: "production" });
  assert.equal(page.config.poweredByHeader, false);
  assert.equal(page.source, "/:path*");
  assert.equal(page["X-Content-Type-Options"], "nosniff");
  assert.equal(page["X-Frame-Options"], "DENY");
  assert.match(page["Content-Security-Policy"], /frame-ancestors 'none'/);
});

test("the live site never allows code made from text", async () => {
  const live = await headersWith({ NODE_ENV: "production" });
  const dev = await headersWith({ NODE_ENV: "development" });
  assert.doesNotMatch(live["Content-Security-Policy"], /unsafe-eval/);
  assert.match(dev["Content-Security-Policy"], /unsafe-eval/); // React needs it
});

test("Google may load only when Google login is set up", async () => {
  const off = await headersWith({ NEXT_PUBLIC_GOOGLE_CLIENT_ID: "" });
  const on = await headersWith({ NEXT_PUBLIC_GOOGLE_CLIENT_ID: "some-id" });
  assert.doesNotMatch(off["Content-Security-Policy"], /google/);
  assert.match(on["Content-Security-Policy"], /frame-src [^;]*google/);
});
