"use client";

import {
  Box,
  CreditCard,
  LogOut,
  type LucideIcon,
  MapPin,
  PenLine,
  RotateCcw,
  ShoppingCart,
  Sprout,
  User,
} from "lucide-react";
import Link from "next/link";
import { useRef } from "react";
import { useLogout } from "@/components/site/use-logout";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";

const tile =
  "flex min-h-14 items-center gap-2.5 rounded-2xl border bg-card px-2.5 py-1.5 text-left";

function Face({
  icon: Icon,
  label,
  hint,
}: {
  icon: LucideIcon;
  label: string;
  hint: string;
}) {
  return (
    <>
      <span
        aria-hidden="true"
        className="flex size-8 shrink-0 items-center justify-center rounded-full bg-muted text-primary"
      >
        <Icon className="size-4" />
      </span>
      <span className="flex min-w-0 flex-col leading-snug">
        <strong className="text-xs">{label}</strong>
        <span className="text-xs text-muted-foreground">{hint}</span>
      </span>
    </>
  );
}

function Group({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <>
      <h3 className="mt-1 text-sm font-bold">{title}</h3>
      <div className="grid grid-cols-2 gap-2">{children}</div>
    </>
  );
}

/** Everything a customer can do, so nobody has to guess what to type. */
export function ActionsSheet({
  open,
  onOpenChange,
  onSend,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSend: (text: string) => void;
}) {
  const logout = useLogout();
  // Opened from a plain button, so remember where the keyboard was.
  const opener = useRef<HTMLElement | null>(null);

  const say = (icon: LucideIcon, label: string, hint: string, text: string) => (
    <button
      type="button"
      className={tile}
      onClick={() => {
        onOpenChange(false);
        onSend(text);
      }}
    >
      <Face icon={icon} label={label} hint={hint} />
    </button>
  );
  const go = (icon: LucideIcon, label: string, hint: string, href: string) => (
    // Closed on the way out: Next keeps this page, and would show it open again.
    <Link href={href} className={tile} onClick={() => onOpenChange(false)}>
      <Face icon={icon} label={label} hint={hint} />
    </Link>
  );

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent
        side="bottom"
        aria-describedby={undefined}
        onOpenAutoFocus={() => {
          opener.current = document.activeElement as HTMLElement | null;
        }}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          opener.current?.focus();
        }}
        className="mx-auto max-h-[90dvh] max-w-170 gap-2 overflow-y-auto rounded-t-2xl p-3.5"
      >
        <SheetTitle className="text-lg font-bold text-primary">
          All actions
        </SheetTitle>
        <Group title="Shop">
          {say(
            Sprout,
            "Plan a meal",
            "within a budget",
            "Plan a meal for 4 people within ৳500",
          )}
          {say(MapPin, "Farms near me", "on the map", "Farms near me")}
          {go(
            ShoppingCart,
            "My cart",
            "see and change",
            "/dashboard/customer/cart",
          )}
        </Group>
        <Group title="Orders">
          {say(Box, "Track order", "where it is now", "Where is my order?")}
          {say(
            RotateCcw,
            "Order again",
            "at today's prices",
            "Order my last order again",
          )}
          {say(CreditCard, "Pay", "opens SSLCommerz", "I want to pay my order")}
          {say(
            PenLine,
            "Change or cancel",
            "before you pay",
            "I want to change or cancel my order",
          )}
        </Group>
        <Group title="Account">
          {go(User, "My profile", "name, phone", "/dashboard/customer/profile")}
          {go(
            MapPin,
            "My address",
            "for delivery",
            "/dashboard/customer/profile",
          )}
          <button
            type="button"
            className={tile}
            disabled={logout.isPending}
            onClick={() => {
              onOpenChange(false);
              logout.mutate();
            }}
          >
            <Face icon={LogOut} label="Log out" hint="this device" />
          </button>
        </Group>
      </SheetContent>
    </Sheet>
  );
}
