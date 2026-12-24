"use client";

import Link from "next/link";
import { AiLink } from "@/components/ai/ai-link";
import { Account, Logo } from "@/components/shop/nav";
import { AuthLink } from "@/components/site/auth-link";
import { useUser } from "@/components/site/use-user";
import { look } from "@/lib/look";

const link =
  "inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 font-semibold hover:bg-mint max-sm:px-2";

/** The menu of the home, login and sign up pages. */
export function LandingHeader() {
  const { data: user, isPending } = useUser();
  return (
    <header className="relative mx-auto flex w-full max-w-310 flex-wrap items-center justify-between gap-x-3 gap-y-1 px-4 py-3 sm:gap-x-6 sm:px-6">
      <Logo />
      <nav
        aria-label="Main"
        className="flex flex-wrap items-center gap-2 max-md:order-last max-md:w-full max-md:justify-between max-md:gap-0"
      >
        <Link href="/products" className={link}>
          Products
        </Link>
        <Link href="/farmers" className={link}>
          Farmers
        </Link>
        <AiLink className={link} />
        <Link href="/register?role=FARMER" className={link}>
          <span>
            Sell<span className="max-sm:hidden"> on FarmCart</span>
          </span>
        </Link>
      </nav>
      <div className="flex items-center gap-3">
        <Account />
        {!isPending && !user && (
          <AuthLink href="/register" className={look.primary}>
            Sign up
          </AuthLink>
        )}
      </div>
    </header>
  );
}
