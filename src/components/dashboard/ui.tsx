"use client";

import type { LucideIcon } from "lucide-react";
import { useSyncExternalStore } from "react";
import { AuthLink } from "@/components/site/auth-link";
import { useUser } from "@/components/site/use-user";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { card, look } from "@/lib/look";
import { type OrderStatus, statuses } from "@/lib/orders";
import type { User } from "@/lib/types";

export function PageTitle({
  title,
  children,
}: {
  title: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1">
      <h1 className="text-3xl font-bold">{title}</h1>
      {children && <p className="text-muted-foreground">{children}</p>}
    </div>
  );
}

export function Badge({
  className,
  children,
}: {
  className: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={`inline-block whitespace-nowrap rounded-full px-3 py-1 text-xs font-semibold ${className}`}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status }: { status: OrderStatus }) {
  return (
    <Badge className={statuses[status].className}>
      {statuses[status].label}
    </Badge>
  );
}

export function Loading() {
  return (
    <output
      aria-label="Loading"
      className="block h-64 animate-pulse rounded-2xl bg-muted"
    />
  );
}

export function LoadError({ error }: { error: Error }) {
  return (
    <p role="alert" className="rounded-2xl border p-6 text-center">
      {error.message}
    </p>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return (
    <p className="rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
      {children}
    </p>
  );
}

const subscribe = () => () => {};

/** Shows its content only to the right kind of account. The API checks this again. */
export function RoleOnly({
  account,
  children,
}: {
  account: User["role"];
  children: (user: User) => React.ReactNode;
}) {
  const { data: user, isPending } = useUser();
  // False while React attaches to the server's HTML, which only has the loader.
  const hydrated = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  if (!hydrated || isPending) return <Loading />;
  if (user?.role === account) return children(user);
  return (
    <div className="flex flex-col items-center gap-4 rounded-2xl border p-10 text-center">
      <p>
        {user
          ? `This page is for ${account.toLowerCase()} accounts.`
          : "Please log in to see this page."}
      </p>
      {!user && (
        <AuthLink href="/login" className={look.primary}>
          Log in
        </AuthLink>
      )}
    </div>
  );
}

export function ConfirmButton({
  label,
  ariaLabel,
  title,
  text,
  confirm,
  onConfirm,
  disabled,
  className = look.rowDanger,
}: {
  label: string;
  ariaLabel?: string;
  title: string;
  text: string;
  confirm: string;
  onConfirm: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button
          type="button"
          aria-label={ariaLabel}
          disabled={disabled}
          className={className}
        >
          {label}
        </button>
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
          <AlertDialogDescription>{text}</AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Go back</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>{confirm}</AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

/** A row of numbers with an icon, at the top of an overview. */
export function Stats({
  cards,
}: {
  cards: {
    icon: LucideIcon;
    title: string;
    value: React.ReactNode;
    note: string;
  }[];
}) {
  return (
    <ul className="grid grid-cols-2 gap-4 max-sm:gap-3 min-[80rem]:grid-cols-4">
      {cards.map(({ icon: Icon, title, value, note }) => (
        <li
          key={title}
          className={`${card} flex gap-4 max-sm:flex-col max-sm:gap-2 max-sm:p-4 sm:items-center`}
        >
          <span className="flex size-12 shrink-0 max-sm:size-10 items-center justify-center rounded-full bg-mint">
            <Icon className="size-6 text-primary" aria-hidden />
          </span>
          <div className="min-w-0">
            <p className="text-muted-foreground">{title}</p>
            <p className="text-2xl font-bold">{value}</p>
            <p className="text-xs text-muted-foreground">{note}</p>
          </div>
        </li>
      ))}
    </ul>
  );
}

/** Rounded filter buttons above a list. */
export function Chips<T extends string>({
  options,
  value,
  onChange,
  label: name = "Filter by status",
}: {
  label?: string;
  options: [T | undefined, string][];
  value: T | undefined;
  onChange: (value: T | undefined) => void;
}) {
  return (
    <fieldset className="flex flex-wrap gap-2">
      <legend className="sr-only">{name}</legend>
      {options.map(([option, label]) => (
        <button
          key={label}
          type="button"
          aria-pressed={value === option}
          className={`inline-flex min-h-11 items-center rounded-full border px-4 text-sm font-semibold ${value === option ? "border-forest bg-forest text-white" : "border-line bg-card hover:bg-muted"}`}
          onClick={() => onChange(option)}
        >
          {label}
        </button>
      ))}
    </fieldset>
  );
}

export function Pager({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  if (totalPages <= 1) return null;
  const first = Math.max(1, Math.min(page - 2, totalPages - 4));
  const numbers = Array.from(
    { length: Math.min(totalPages, 5) },
    (_, index) => first + index,
  );
  const button = `${look.outline} min-w-11`;
  return (
    <nav aria-label="Pages" className="flex flex-wrap justify-center gap-2">
      <button
        type="button"
        className={button}
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
      >
        Previous
      </button>
      {numbers.map((number) => (
        <button
          key={number}
          type="button"
          aria-current={number === page ? "page" : undefined}
          className={`${number === page ? look.primary : look.outline} min-w-11`}
          onClick={() => onChange(number)}
        >
          {number}
        </button>
      ))}
      <button
        type="button"
        className={button}
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
      >
        Next
      </button>
    </nav>
  );
}

export function Table({
  heads,
  className,
  children,
}: {
  heads: string[];
  /** The minimum width; the table scrolls sideways below it. */
  className: string;
  children: React.ReactNode;
}) {
  return (
    <div className="overflow-x-auto rounded-2xl border">
      <table className={`w-full border-collapse text-sm ${className}`}>
        <thead className="bg-surface">
          <tr>
            {heads.map((head) => (
              <th
                key={head}
                className={`px-3 py-2.5 text-xs font-semibold text-muted-foreground ${head.startsWith("Action") ? "text-right" : "text-left"}`}
              >
                {head}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}
