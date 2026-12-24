"use client";

import { ArrowUp, MapPin } from "lucide-react";
import { type Ref, useId } from "react";
import { round } from "./look";

/** Uses the customer's location, to measure distance. */
export function LocationButton({
  near,
  onNear,
}: {
  /** Whether it is being used. */
  near: boolean;
  onNear: () => void;
}) {
  return (
    <button
      type="button"
      aria-label="Use my location"
      aria-pressed={near}
      className={`${round} ${near ? "bg-forest text-white" : "bg-muted text-primary"}`}
      onClick={onNear}
    >
      <MapPin className="size-4.5" aria-hidden />
    </button>
  );
}

export function Composer({
  text,
  onText,
  onSend,
  busy,
  tool,
  placeholder,
  inputRef,
}: {
  text: string;
  onText: (text: string) => void;
  onSend: (text: string) => void;
  busy: boolean;
  /** The extra button: location for customers, a photo for farmers. */
  tool?: React.ReactNode;
  placeholder: string;
  inputRef: Ref<HTMLInputElement>;
}) {
  const id = useId();
  return (
    <form
      className="flex items-center gap-1.5 rounded-full border bg-card p-1"
      onSubmit={(event) => {
        event.preventDefault();
        onSend(text);
      }}
    >
      {tool}
      <label htmlFor={id} className="sr-only">
        Message FarmCart AI
      </label>
      <input
        ref={inputRef}
        id={id}
        value={text}
        maxLength={500}
        autoComplete="off"
        placeholder={placeholder}
        onChange={(event) => onText(event.target.value)}
        className="min-h-11 min-w-0 flex-1 bg-transparent px-1 text-sm outline-none"
      />
      <button
        type="submit"
        aria-label="Send"
        disabled={busy || !text.trim()}
        className={`${round} bg-forest text-white`}
      >
        <ArrowUp className="size-5" aria-hidden />
      </button>
    </form>
  );
}
