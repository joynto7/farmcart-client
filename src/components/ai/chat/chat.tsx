"use client";

import { useMutation } from "@tanstack/react-query";
import { LayoutGrid, Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { useUser } from "@/components/site/use-user";
import { useAiStatus } from "@/lib/ai";
import { api } from "@/lib/api";
import {
  type AnswerEntry,
  type ChatReply,
  checkoutTarget,
  type Entry,
  toHistory,
} from "@/lib/chat";
import { useChat } from "@/lib/chat-store";
import { browserLocation, type Point } from "@/lib/farm";
import { useWide } from "@/lib/use-wide";
import { ActionsSheet } from "./actions-sheet";
import { BasketCard } from "./basket-card";
import { CheckoutCard } from "./checkout-card";
import { Composer, LocationButton } from "./composer";
import { FarmColumn, FarmStrip } from "./farm-panel";
import { FarmerChat } from "./farmer/chat";
import { ChatHeader } from "./header";
import { outline } from "./look";
import { OrderCard } from "./order-card";
import { Bubble, Says } from "./parts";
import { Start } from "./start";

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/** The newest answer that has a basket. */
const lastWithBasket = (entries: Entry[]) =>
  entries.findLast(
    (entry): entry is AnswerEntry =>
      entry.role === "assistant" && entry.baskets.length > 0,
  );

function Notice({
  text,
  href,
  link,
}: {
  text: string;
  href: string;
  link: string;
}) {
  return (
    <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
      <p className="text-sm">{text}</p>
      <Link href={href} className={outline}>
        {link}
      </Link>
    </div>
  );
}

/**
 * Next keeps a page alive when you leave it. A new key for each person empties
 * the message box and forgets the location when somebody else logs in.
 */
export function Chat() {
  const { data: user } = useUser();
  return <ChatFor key={user?.id ?? "visitor"} />;
}

function ChatFor() {
  const status = useAiStatus();
  const { data: user, isPending } = useUser();
  const entries = useChat((chat) => chat.entries);
  const owner = useChat((chat) => chat.owner);
  const left = useChat((chat) => chat.left);
  const generation = useChat((chat) => chat.generation);
  const [text, setText] = useState("");
  // Sent only with this chat's messages, and never saved.
  const [place, setPlace] = useState<Point | null>(null);
  const wide = useWide();
  const [actions, setActions] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  // True after sending from the message box, so the cursor goes back to it.
  const typing = useRef(false);

  const customer = user?.role === "CUSTOMER" ? user : null;
  useEffect(() => {
    if (customer) useChat.getState().setOwner(customer.id);
  }, [customer]);

  const ask = useMutation({
    mutationFn: ({ message }: { message: string; generation: number }) =>
      api<ChatReply>("/ai/chat", {
        messages: toHistory(useChat.getState().entries, message),
        location: place
          ? { latitude: place.latitude, longitude: place.longitude }
          : undefined,
      }),
    onSuccess: ({ left, ...reply }, sent) => {
      const chat = useChat.getState();
      const answer: AnswerEntry = {
        ...reply,
        id: newId(),
        role: "assistant",
        checkoutIndex: null,
        placed: {},
      };
      chat.add(
        sent.generation,
        [{ id: newId(), role: "user", text: sent.message }, answer],
        left,
      );
      if (reply.checkout && sent.generation === chat.generation) {
        const target = checkoutTarget(useChat.getState().entries);
        if (target) chat.startCheckout(target, 0);
      }
    },
    onError: (error, sent) => {
      toast.error(error.message);
      // Nothing was added to the chat, so the words go back in the box.
      if (sent.generation === useChat.getState().generation)
        setText((typed) => typed || sent.message);
    },
  });
  const locate = useMutation({
    mutationFn: browserLocation,
    onSuccess: (found) => {
      setPlace(found);
      toast.info("FarmCart uses your location to measure distance only");
    },
    onError: (error) => toast.error(error.message),
  });

  // "New chat" or a logout while waiting: that answer no longer belongs here.
  const busy = ask.isPending && ask.variables?.generation === generation;

  function send(message: string) {
    const trimmed = message.trim().slice(0, 500);
    if (!trimmed || busy) return;
    setText("");
    // The thread is reversed, so 0 is the newest message.
    thread.current?.scrollTo({ top: 0 });
    ask.mutate({
      message: trimmed,
      generation: useChat.getState().generation,
    });
  }

  // The box is rebuilt when the first message moves it to the bottom.
  const started = busy || (owner === customer?.id && entries.length > 0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the box is rebuilt
  useEffect(() => {
    if (typing.current) input.current?.focus();
    // Once only: coming back to the page later must not open the keyboard.
    typing.current = false;
  }, [started]);

  if (isPending || status.isPending)
    return (
      <>
        <ChatHeader />
        <p className="p-6 text-center text-muted-foreground">Loading…</p>
      </>
    );
  if (!status.data?.enabled)
    return (
      <>
        <ChatHeader />
        <Notice
          text="The AI is not switched on yet."
          href="/products"
          link="Browse products"
        />
      </>
    );
  if (user?.role === "FARMER") return <FarmerChat user={user} />;
  if (user && !customer)
    return (
      <>
        <ChatHeader />
        <Notice
          text="The chat is for shopping."
          href={`/dashboard/${user.role.toLowerCase()}`}
          link="Open your dashboard"
        />
      </>
    );

  const composer = (placeholder: string) => (
    <Composer
      text={text}
      onText={setText}
      onSend={(message) => {
        typing.current = true;
        send(message);
        input.current?.focus();
      }}
      inputRef={input}
      busy={busy}
      tool={
        <LocationButton
          near={place !== null}
          onNear={() => (place ? setPlace(null) : locate.mutate())}
        />
      }
      placeholder={placeholder}
    />
  );

  const sheet = (
    <ActionsSheet open={actions} onOpenChange={setActions} onSend={send} />
  );

  // Never show a chat that belongs to the person who used this browser before.
  const shown = customer && owner === customer.id ? entries : [];

  if (shown.length === 0 && !busy)
    return (
      <>
        <ChatHeader />
        <Start
          name={customer?.name ?? null}
          composer={composer("Ask or tell me what to do")}
          onSend={send}
          onActions={() => setActions(true)}
        />
        {sheet}
      </>
    );

  const first = shown.find((entry) => entry.role === "user");
  const title = first?.text ?? ask.variables?.message ?? "FarmCart AI";
  const latest = shown.findLast(
    (entry): entry is AnswerEntry => entry.role === "assistant",
  );
  const target = lastWithBasket(shown);
  const chat = useChat.getState();
  const shownFor = customer?.id ?? "";

  return (
    <>
      <ChatHeader />
      <main className="flex min-h-0 flex-1">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex shrink-0 items-center justify-between gap-2.5 border-b px-4 py-1">
            <h1 className="truncate text-sm font-bold">{title}</h1>
            <button
              type="button"
              className={outline}
              onClick={() => {
                useChat.getState().clear();
                if (customer) useChat.getState().setOwner(customer.id);
                setText("");
              }}
            >
              <Plus className="size-4" aria-hidden />
              New chat
            </button>
          </div>
          {/* Reversed, so it opens at the newest message and stays there. */}
          <div
            ref={thread}
            className="flex min-h-0 flex-1 flex-col-reverse overflow-y-auto"
          >
            <div
              role="log"
              aria-label="Chat"
              className="mx-auto flex w-full max-w-170 flex-col gap-3.5 p-3.5"
            >
              {shown.map((entry) =>
                entry.role === "user" ? (
                  <Bubble key={entry.id}>{entry.text}</Bubble>
                ) : (
                  <Says key={entry.id} text={entry.message}>
                    {entry.baskets.map((basket, index) => (
                      <BasketCard
                        key={`${basket.farmer.id}-${basket.items.map((item) => item.product.id).join()}`}
                        basket={basket}
                        budget={entry.budget}
                        locked={entry.placed[index] !== undefined}
                        onChange={(next) =>
                          chat.replaceBasket(entry.id, index, next)
                        }
                        onOrder={() => chat.startCheckout(entry.id, index)}
                      />
                    ))}
                    {entry.baskets.map((basket, index) => {
                      const orderId = entry.placed[index];
                      const key = `order-${entry.id}-${index}`;
                      if (orderId)
                        return (
                          <OrderCard
                            key={key}
                            orderId={orderId}
                            onSend={send}
                          />
                        );
                      if (entry.checkoutIndex !== index) return null;
                      return (
                        <CheckoutCard
                          key={key}
                          basket={basket}
                          budget={entry.budget}
                          entryId={entry.id}
                          index={index}
                          userId={shownFor}
                        />
                      );
                    })}
                    {entry.orders.map((order) => (
                      <OrderCard
                        key={order.id}
                        orderId={order.id}
                        initial={order}
                        onSend={send}
                      />
                    ))}
                    {/* Only the newest answer gets a map. */}
                    {!wide && entry.id === target?.id && (
                      <FarmStrip baskets={entry.baskets} place={place} />
                    )}
                  </Says>
                ),
              )}
              {busy && (
                <>
                  <Bubble>{ask.variables?.message}</Bubble>
                  <Says text="Looking through the farms…" />
                </>
              )}
            </div>
          </div>
          <div className="mx-auto flex w-full max-w-170 shrink-0 flex-col gap-2 px-3 pb-2 pt-1.5">
            <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
              <button
                type="button"
                className={`${outline} border-transparent! bg-forest! text-white`}
                onClick={() => setActions(true)}
              >
                <LayoutGrid className="size-4" aria-hidden />
                All actions
              </button>
              {target && target.checkoutIndex === null && !target.placed[0] && (
                <button
                  type="button"
                  className={outline}
                  onClick={() => chat.startCheckout(target.id, 0)}
                >
                  Order this
                </button>
              )}
              {latest?.suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  className={outline}
                  disabled={busy}
                  onClick={() => send(suggestion)}
                >
                  {suggestion}
                </button>
              ))}
            </div>
            {composer("Ask or tell me what to do")}
            <p className="text-center text-xs text-muted-foreground">
              {left === null ? "" : `${left} messages left today. `}The chat
              clears when you reload the page.
            </p>
          </div>
        </div>
        {wide && target && (
          <FarmColumn baskets={target.baskets} place={place} />
        )}
      </main>
      {sheet}
    </>
  );
}
