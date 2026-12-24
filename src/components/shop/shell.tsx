"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ChartColumn,
  CirclePlus,
  CreditCard,
  House,
  Leaf,
  type LucideIcon,
  MapPin,
  Package,
  Settings,
  ShoppingCart,
  Store,
  User,
  Users,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Suspense } from "react";
import { AiLink } from "@/components/ai/ai-link";
import { useUser } from "@/components/site/use-user";
import { api } from "@/lib/api";
import { look } from "@/lib/look";
import type { OrderList } from "@/lib/orders";
import { CartBubble, Footer } from "./footer";
import { Logo, type SearchPage, TopBar } from "./nav";

type MenuLink = { href: string; label: string; icon: LucideIcon };
type Menu = {
  links: MenuLink[];
  /** Orders in this status wait for this person. The menu counts them. */
  waiting?: "PAID" | "PENDING";
  promo?: { image: string; title: string; text: string; action: string } & {
    href: string;
  };
};

const customer = "/dashboard/customer";
const farmer = "/dashboard/farmer";
const admin = "/dashboard/admin";

const buy = {
  image: "/shop/support.jpg",
  title: "Eat fresh",
  text: "Buy straight from farms near you.",
  action: "Find farmers",
  href: "/farmers",
};

const menus: Record<"customer" | "farmer" | "admin", Menu> = {
  customer: {
    links: [
      { href: customer, label: "Overview", icon: House },
      { href: "/products", label: "Products", icon: Leaf },
      { href: `${customer}/orders`, label: "My orders", icon: Package },
      { href: `${customer}/cart`, label: "Cart", icon: ShoppingCart },
      { href: `${customer}/profile`, label: "Profile", icon: User },
      { href: `${customer}/settings`, label: "Settings", icon: Settings },
    ],
    waiting: "PENDING", // the customer still has to pay these
    promo: buy,
  },
  farmer: {
    links: [
      { href: farmer, label: "Overview", icon: House },
      { href: `${farmer}/products`, label: "My products", icon: Package },
      {
        href: `${farmer}/products/new`,
        label: "Add product",
        icon: CirclePlus,
      },
      { href: `${farmer}/orders`, label: "Orders", icon: ShoppingCart },
      { href: `${farmer}/location`, label: "Farm location", icon: MapPin },
      { href: `${farmer}/profile`, label: "Profile", icon: User },
      { href: `${farmer}/settings`, label: "Settings", icon: Settings },
    ],
    waiting: "PAID", // the farmer still has to approve these
    promo: {
      image: "/shop/grow.jpg",
      title: "Grow together",
      text: "See your products as customers see them.",
      action: "Open the shop",
      href: "/products",
    },
  },
  admin: {
    links: [
      { href: admin, label: "Overview", icon: House },
      { href: `${admin}/users`, label: "Users", icon: Users },
      { href: `${admin}/payments`, label: "Payments", icon: CreditCard },
      { href: "/products", label: "Shop", icon: Store },
      { href: `${admin}/profile`, label: "Profile", icon: User },
      { href: `${admin}/settings`, label: "Settings", icon: Settings },
    ],
  },
};

/** The menu of the public shop pages. "Analytics" is the person's overview. */
function useShopMenu(): Menu {
  const { data: user } = useUser();
  const home = `/dashboard/${user?.role.toLowerCase() ?? "customer"}`;
  return {
    links: [
      { href: "/products", label: "Products", icon: Leaf },
      { href: "/farmers", label: "Farmers", icon: Users },
      {
        // Admins have no orders page; they see payments instead.
        href: user?.role === "ADMIN" ? `${home}/payments` : `${home}/orders`,
        label: user?.role === "ADMIN" ? "Payments" : "Orders",
        icon: ShoppingCart,
      },
      { href: home, label: "Analytics", icon: ChartColumn },
      { href: `${home}/settings`, label: "Settings", icon: Settings },
    ],
    promo: buy,
  };
}

const item =
  "flex min-h-11 shrink-0 items-center gap-3.5 whitespace-nowrap rounded-lg px-3.5 font-semibold max-lg:[&_svg]:hidden";

function Links({ menu, current }: { menu: Menu; current?: string }) {
  const { data } = useQuery({
    queryKey: ["orders", 1, 1, menu.waiting],
    queryFn: () =>
      api<OrderList>(`/orders?page=1&limit=1&status=${menu.waiting}`),
    enabled: Boolean(menu.waiting),
  });
  const [first, ...others] = menu.links;
  const link = ({ href, label, icon: Icon }: MenuLink) => (
    <Link
      key={href}
      href={href}
      aria-current={href === current ? "page" : undefined}
      className={`${item} ${href === current ? "bg-mint text-green-ink" : "hover:bg-muted"}`}
    >
      <Icon className="size-5" aria-hidden />
      {label}
      {label.endsWith("rders") && !!data?.total && (
        <span className="ml-auto rounded-full bg-forest px-2 text-xs text-white">
          {data.total}
        </span>
      )}
    </Link>
  );
  return (
    <>
      {first && link(first)}
      <AiLink className={`${item} hover:bg-muted`} />
      {others.map(link)}
    </>
  );
}

function CurrentLinks({ menu }: { menu: Menu }) {
  const path = usePathname();
  // The longest matching link wins, so "Add product" does not also light up
  // "My products". An overview is only current on its own page.
  const current = menu.links
    .filter(
      ({ href }) =>
        path === href ||
        (path.startsWith(`${href}/`) && !/^\/dashboard\/\w+$/.test(href)),
    )
    .sort((a, b) => b.href.length - a.href.length)[0]?.href;
  return <Links menu={menu} current={current} />;
}

function Frame({
  menu,
  search,
  shop,
  children,
}: {
  menu: Menu;
  search: SearchPage;
  shop?: boolean;
  children: React.ReactNode;
}) {
  // The address is only known in the browser, so the first HTML marks no link.
  const links = (
    <Suspense fallback={<Links menu={menu} />}>
      <CurrentLinks menu={menu} />
    </Suspense>
  );
  const { promo } = menu;
  return (
    <div className="flex grow">
      <aside className="hidden w-58 shrink-0 border-r lg:block">
        <div className="sticky top-0 flex max-h-dvh flex-col overflow-y-auto">
          <div className="flex h-17 shrink-0 items-center border-b px-6">
            <Logo />
          </div>
          <nav aria-label="Main" className="flex flex-col gap-1 p-3">
            {links}
          </nav>
          {promo && (
            <div className="m-3 shrink-0 overflow-hidden rounded-2xl bg-mint">
              <Image
                src={promo.image}
                alt=""
                width={208}
                height={96}
                className="h-24 w-full object-cover"
              />
              <div className="flex flex-col items-start p-4">
                <p className="font-bold">{promo.title}</p>
                <p className="mb-3 text-xs text-muted-foreground">
                  {promo.text}
                </p>
                <Link href={promo.href} className={look.primary}>
                  {promo.action}
                </Link>
              </div>
            </div>
          )}
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <TopBar search={search} />
        {/* Small screens have no side menu, so the links move here. */}
        <nav
          aria-label="Sections"
          className="flex gap-1 overflow-x-auto border-b px-2 py-1.5 lg:hidden"
        >
          {links}
        </nav>
        <main className="mx-auto flex w-full max-w-350 flex-col gap-5 px-4 pb-14 pt-5 lg:px-6">
          <Suspense>{children}</Suspense>
        </main>
        {shop && (
          <>
            <Footer />
            <CartBubble />
          </>
        )}
      </div>
    </div>
  );
}

/** Side menu and top bar of the customer, farmer and admin pages. */
export function DashboardShell({
  account,
  children,
}: {
  account: keyof typeof menus;
  children: React.ReactNode;
}) {
  return (
    <Frame
      menu={menus[account]}
      search={account === "farmer" ? "/dashboard/farmer/products" : "/products"}
    >
      {children}
    </Frame>
  );
}

/** The same frame for the public shop pages, with a footer and the cart. */
export function ShopShell({
  search = "/products",
  children,
}: {
  search?: SearchPage;
  children: React.ReactNode;
}) {
  return (
    <Frame menu={useShopMenu()} search={search} shop>
      {children}
    </Frame>
  );
}
