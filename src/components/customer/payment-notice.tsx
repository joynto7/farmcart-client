"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { noticeIsTrue, type Order } from "@/lib/orders";

const notices: Record<string, [string, string]> = {
  success: ["Payment received. The farmer can now see your order.", "bg-mint"],
  refund: [
    "Your money was received, but the order could not be filled. It is marked for a refund.",
    "bg-sand",
  ],
  failed: ["The payment failed. You can try again.", "bg-blush"],
  cancelled: [
    "You cancelled the payment. The order is still waiting.",
    "bg-sand",
  ],
  error: [
    "We could not confirm the payment. Check the order's status before paying again.",
    "bg-blush",
  ],
};

/** The server sends the browser back with ?payment=... after SSLCommerz. */
export function PaymentNotice({ order }: { order?: Order }) {
  // Remembered here, because it is taken out of the address below.
  const [result] = useState(useSearchParams().get("payment"));

  // Shown once: a reload or a saved link does not repeat it.
  useEffect(() => {
    if (!result) return;
    const url = new URL(window.location.href);
    url.searchParams.delete("payment");
    window.history.replaceState(null, "", url);
  }, [result]);

  const notice = noticeIsTrue(result, order) && notices[result ?? ""];
  if (!notice) return null;
  return (
    <output
      className={`block rounded-2xl px-5 py-4 font-semibold ${notice[1]}`}
    >
      {notice[0]}
    </output>
  );
}
