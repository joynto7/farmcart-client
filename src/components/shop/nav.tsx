"use client";

import { useQuery } from "@tanstack/react-query";
import { Bell, ChevronDown, Leaf, Search } from "lucide-react";
import Form from "next/form";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef } from "react";
import { AuthLink } from "@/components/site/auth-link";
import { useLogout } from "@/components/site/use-logout";
import { useUser } from "@/components/site/use-user";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { api } from "@/lib/api";
import type { OrderList } from "@/lib/orders";

/** The name is the same size on every page. */
export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link
      href="/"
      className={`flex items-center gap-2 text-lg font-bold ${className}`}
    >
      <Leaf
        className="size-8 fill-primary text-primary-foreground"
        aria-hidden
      />
      FarmCart
    </Link>
  );
}

/** The page that the search box sends people to. */
export type SearchPage =
  | "/products"
  | "/farmers"
  | "/dashboard/farmer/products";

function SearchBox({ action }: { action: SearchPage }) {
  const search = useSearchParams().get("search") ?? "";
  const input = useRef<HTMLInputElement>(null);

  // ⌘K or Ctrl+K jumps to the search box.
  useEffect(() => {
    const focus = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "k") {
        event.preventDefault();
        input.current?.focus();
      }
    };
    window.addEventListener("keydown", focus);
    return () => window.removeEventListener("keydown", focus);
  }, []);

  return (
    <Form
      action={action}
      className="flex h-11 w-full max-w-120 items-center gap-3 rounded-lg border-[1.5px] border-input px-3 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30"
    >
      <Search className="size-4 shrink-0" aria-hidden />
      <input
        key={search}
        ref={input}
        type="search"
        name="search"
        maxLength={80}
        defaultValue={search}
        aria-label="Search"
        placeholder={
          action === "/products"
            ? "Search products..."
            : action === "/farmers"
              ? "Search farmers..."
              : "Search your products..."
        }
        className="min-w-0 flex-1 bg-transparent outline-none"
      />
      <kbd className="rounded-md border px-2 text-xs text-muted-foreground">
        ⌘ K
      </kbd>
    </Form>
  );
}

export function Account() {
  const { data: user, isPending } = useUser();
  const logout = useLogout();
  // The bell counts orders that wait for this person: a customer has to pay
  // PENDING ones, and a farmer has to approve PAID ones.
  const status = user?.role === "FARMER" ? "PAID" : "PENDING";
  const { data: waiting } = useQuery({
    queryKey: ["orders", 1, 1, status],
    queryFn: () => api<OrderList>(`/orders?page=1&limit=1&status=${status}`),
    enabled: user?.role === "CUSTOMER" || user?.role === "FARMER",
  });

  if (isPending) return null;
  if (!user) {
    return (
      <AuthLink
        href="/login"
        className="inline-flex min-h-11 items-center whitespace-nowrap font-semibold"
      >
        Log in
      </AuthLink>
    );
  }
  const home = `/dashboard/${user.role.toLowerCase()}`;
  const initials = user.name
    .split(" ")
    .slice(0, 2)
    .map((word) => word[0])
    .join("")
    .toUpperCase();

  return (
    <div className="flex items-center gap-5">
      <Link
        href={user.role === "ADMIN" ? home : `${home}/orders`}
        aria-label={`Notifications: ${waiting?.total ?? 0} orders waiting for you`}
        className="relative inline-flex size-11 items-center justify-center rounded-lg hover:bg-muted"
      >
        <Bell className="size-5" aria-hidden />
        {!!waiting?.total && (
          <span className="absolute right-0.5 top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-destructive px-1 text-xs font-bold leading-none text-white">
            {waiting.total}
          </span>
        )}
      </Link>
      <DropdownMenu>
        <DropdownMenuTrigger className="flex items-center min-h-11 gap-2 font-semibold">
          <span className="flex size-9 items-center justify-center rounded-full bg-mint text-xs font-bold text-green-ink">
            {initials}
          </span>
          <span className="max-sm:hidden">{user.name}</span>
          <ChevronDown className="size-4" aria-hidden />
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem asChild>
            <Link href={home}>Dashboard</Link>
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => logout.mutate()}>
            Log out
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

export function TopBar({ search }: { search: SearchPage }) {
  return (
    <header className="flex h-17 shrink-0 items-center justify-between gap-4 border-b px-4 lg:px-6">
      <Logo className="lg:hidden" />
      <div className="flex flex-1 max-sm:hidden">
        <Suspense>
          <SearchBox action={search} />
        </Suspense>
      </div>
      <Account />
    </header>
  );
}
