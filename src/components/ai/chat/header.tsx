"use client";

import { Sprout } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/shop/nav";
import { AuthLink } from "@/components/site/auth-link";
import { useUser } from "@/components/site/use-user";

const link =
  "inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 font-semibold hover:bg-muted max-[400px]:px-1.5";

export function ChatHeader() {
  const { data: user, isPending } = useUser();
  return (
    <header className="flex h-17 shrink-0 items-center justify-between gap-2 border-b px-4 lg:px-6">
      {/* On a phone the leaf alone leaves room for the links. */}
      <Logo className="max-sm:gap-0 max-sm:text-[0px]" />
      <nav aria-label="Main" className="flex min-w-0 items-center gap-0.5">
        <Link href="/products" className={link}>
          Products
        </Link>
        <Link href="/farmers" className={link}>
          Farmers
        </Link>
        <Link
          href="/ai"
          aria-current="page"
          className={`${link} bg-mint text-green-ink`}
        >
          <Sprout className="size-5" aria-hidden />
          AI
        </Link>
        {isPending ? null : user ? (
          <Link
            href={`/dashboard/${user.role.toLowerCase()}`}
            className={`${link} min-w-0`}
          >
            <span className="max-w-24 truncate">{user.name.split(" ")[0]}</span>
          </Link>
        ) : (
          <AuthLink href="/login" className={link}>
            Log in
          </AuthLink>
        )}
      </nav>
    </header>
  );
}
