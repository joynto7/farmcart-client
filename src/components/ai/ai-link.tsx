"use client";

import { Sprout } from "lucide-react";
import Link from "next/link";
import { useUser } from "@/components/site/use-user";
import { useAiEnabled } from "@/lib/ai";

/** The menu link to the chat: for shoppers and farmers, and only when AI is on. */
export function AiLink({ className }: { className: string }) {
  const ai = useAiEnabled();
  const { data: user } = useUser();
  if (!ai || user?.role === "ADMIN") return null;
  return (
    <Link href="/ai" className={className}>
      <Sprout className="size-5" aria-hidden />
      AI
    </Link>
  );
}
