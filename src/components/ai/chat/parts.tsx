import { Sprout } from "lucide-react";

export function Bubble({ children }: { children: React.ReactNode }) {
  return (
    <p className="max-w-[80%] self-end wrap-break-word rounded-[16px_16px_4px_16px] bg-mint px-3 py-2 text-sm font-semibold leading-normal text-green-ink">
      {children}
    </p>
  );
}

export function Says({
  text,
  children,
}: {
  text: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex items-start gap-2">
      <span
        aria-hidden="true"
        className="flex size-7 shrink-0 items-center justify-center rounded-[50%_50%_50%_5px] bg-forest text-white"
      >
        <Sprout className="size-4" />
      </span>
      <div className="flex min-w-0 flex-1 flex-col gap-2">
        <p className="wrap-break-word pt-0.5 text-sm font-semibold leading-normal">
          {text}
        </p>
        {children}
      </div>
    </div>
  );
}
