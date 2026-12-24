"use client";

import { Fragment, type ReactNode, useLayoutEffect, useState } from "react";

/**
 * For forms with a password. Next.js hides a page you leave instead of
 * removing it, so the form would keep the email and password for the next
 * person. The cleanup below runs when the page is hidden, and the new key
 * makes React build the form again, empty.
 */
export function EmptyOnLeave({ children }: { children: ReactNode }) {
  const [visit, setVisit] = useState(0);
  useLayoutEffect(() => () => setVisit((n) => n + 1), []);
  return <Fragment key={visit}>{children}</Fragment>;
}
