import type { NextConfig } from "next";

const API_URL = process.env.API_URL ?? "http://localhost:4000";

// React only needs to build code from text while developing.
const evalInDev =
  process.env.NODE_ENV === "development" ? " 'unsafe-eval'" : "";
// The Google button is a script and a frame from Google. Not set up: not allowed.
const google = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID
  ? " https://accounts.google.com/gsi/"
  : "";

// What a page may load. The browser blocks everything else, so text that
// someone sneaks into a page cannot pull in a script from another site.
const contentSecurityPolicy = [
  "default-src 'self'",
  // Next.js writes small scripts into the page itself: 'unsafe-inline'.
  `script-src 'self' 'unsafe-inline'${evalInDev}${google}`,
  `style-src 'self' 'unsafe-inline'${google}`,
  // Farmers may link a photo from any site, and the map loads pictures too.
  "img-src 'self' data: https:",
  // Nominatim finds the place for a typed area name.
  `connect-src 'self' https://nominatim.openstreetmap.org${google}`,
  `frame-src 'self'${google}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'", // no other site may show FarmCart in a frame
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Frame-Options", value: "DENY" }, // the same rule for old browsers
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Other sites see where a visitor came from, but not the full address.
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false, // do not tell visitors what the site is built with
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  cacheComponents: true,
  partialPrefetching: true,
  reactCompiler: true,
  devIndicators: false, // no floating Next.js button while developing
  // The browser only talks to this site, so the login cookie stays first-party.
  // An AI answer can take longer than the 30 seconds the proxy waits by default.
  experimental: { proxyTimeout: 100_000 },
  async rewrites() {
    return [{ source: "/api/:path*", destination: `${API_URL}/api/:path*` }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
