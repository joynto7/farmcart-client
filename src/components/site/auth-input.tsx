"use client";

import { Eye, EyeOff, type LucideIcon } from "lucide-react";
import { useId, useState } from "react";

/** A labelled box with an icon; password boxes get a show/hide button. */
export function AuthInput({
  label,
  icon: Icon,
  error,
  hint,
  type = "text",
  ...props
}: React.ComponentProps<"input"> & {
  label: string;
  icon: LucideIcon;
  error?: string;
  hint?: string;
}) {
  const id = useId();
  const [shown, setShown] = useState(false);
  const secret = type === "password";

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block font-semibold">
        {label}
      </label>
      <div className="flex h-11 items-center gap-2.5 rounded-lg border-[1.5px] border-input bg-background px-3 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/30">
        <Icon className="size-5 shrink-0 text-muted-foreground" aria-hidden />
        <input
          id={id}
          type={secret && shown ? "text" : type}
          aria-invalid={!!error}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none"
          {...props}
        />
        {secret && (
          <button
            type="button"
            aria-label={shown ? "Hide password" : "Show password"}
            onClick={() => setShown(!shown)}
          >
            {shown ? <Eye className="size-5" /> : <EyeOff className="size-5" />}
          </button>
        )}
      </div>
      {hint && !error && (
        <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
      )}
      {error && <p className="mt-1 text-sm text-destructive">{error}</p>}
    </div>
  );
}
