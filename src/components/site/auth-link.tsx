"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { type ComponentProps, Suspense } from "react";
import { safePath, withNext } from "@/lib/after-login";

type Props = Omit<ComponentProps<typeof Link>, "href"> & { href: string };

function LinkFromHere({ href, ...props }: Props) {
  const path = usePathname();
  const query = useSearchParams();
  // The login and register pages pass on the page they were given.
  const next = safePath(`${path}?${query}`) ?? safePath(query.get("next"));
  return <Link {...props} href={withNext(href, next)} />;
}

/** A link to /login or /register that brings people back to this page. */
export function AuthLink(props: Props) {
  return (
    // The address is only known in the browser, so the first HTML has a plain link.
    <Suspense fallback={<Link {...props} />}>
      <LinkFromHere {...props} />
    </Suspense>
  );
}
