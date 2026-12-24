import type { User } from "./types";

/**
 * The page someone wanted before logging in, or null. It comes from the address
 * bar, so anyone can write it: only pages of this site are accepted.
 */
export function safePath(next: unknown): string | null {
  // The browser's own rules decide, because "/\evil.com" also leaves this site.
  const here = "http://farmcart.local";
  if (typeof next !== "string" || !next.startsWith("/")) return null;
  if (!URL.canParse(next, here)) return null;
  const { origin, pathname, search } = new URL(next, here);
  if (origin !== here || pathname.startsWith("//")) return null;
  if (["/", "/login", "/register"].includes(pathname)) return null;
  return pathname + search;
}

/** Where to go after login: the wanted page, else the cart, else the dashboard. */
export function afterLogin(
  next: string | null,
  role: User["role"],
  cartHasItems: boolean,
) {
  const home = `/dashboard/${role.toLowerCase()}`;
  const page = safePath(next);
  // A farmer cannot use a customer's page, so that one is skipped.
  if (page && (!page.startsWith("/dashboard/") || page.startsWith(home)))
    return page;
  return role === "CUSTOMER" && cartHasItems ? `${home}/cart` : home;
}

/** Adds the wanted page to a link to /login or /register. */
export function withNext(href: string, next: string | null) {
  if (!next) return href;
  return `${href}${href.includes("?") ? "&" : "?"}next=${encodeURIComponent(next)}`;
}
