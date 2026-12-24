"use client";

import { useMutation } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { api } from "@/lib/api";
import {
  type FarmerAnswer,
  type FarmerReply,
  toFarmerHistory,
} from "@/lib/farmer-chat";
import { useFarmerChat } from "@/lib/farmer-chat-store";
import type { User } from "@/lib/types";
import { useWide } from "@/lib/use-wide";
import { Composer } from "../composer";
import { ChatHeader } from "../header";
import { outline } from "../look";
import { Bubble, Says } from "../parts";
import { ChangeCard } from "./change-card";
import { DraftCard } from "./draft-card";
import { FarmerColumn } from "./farm-panel";
import { FarmerOrderCard } from "./order-card";
import { PhotoButton, usePhoto } from "./photo";
import { ProductRows } from "./product-rows";
import { SalesCard } from "./sales-card";
import { FarmerStart } from "./start";

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/** The same page as the customer's chat, for running a farm. */
export function FarmerChat({ user }: { user: User }) {
  const entries = useFarmerChat((chat) => chat.entries);
  const owner = useFarmerChat((chat) => chat.owner);
  const left = useFarmerChat((chat) => chat.left);
  const generation = useFarmerChat((chat) => chat.generation);
  const [text, setText] = useState("");
  const wide = useWide();
  const input = useRef<HTMLInputElement>(null);
  const thread = useRef<HTMLDivElement>(null);
  // True after sending from the message box, so the cursor goes back to it.
  const typing = useRef(false);
  const photo = usePhoto(newId);
  // The thread is reversed, so 0 is the newest message.
  const newest = () => thread.current?.scrollTo({ top: 0 });
  const addPhoto = () => {
    newest();
    photo.pick();
  };

  useEffect(() => {
    useFarmerChat.getState().setOwner(user.id);
  }, [user.id]);

  const ask = useMutation({
    mutationFn: ({ message }: { message: string; generation: number }) =>
      api<FarmerReply>("/ai/farmer-chat", {
        messages: toFarmerHistory(useFarmerChat.getState().entries, message),
      }),
    onSuccess: ({ left, ...reply }, sent) => {
      const answer: FarmerAnswer = {
        ...reply,
        id: newId(),
        role: "assistant",
        done: {},
      };
      useFarmerChat
        .getState()
        .add(
          sent.generation,
          [{ id: newId(), role: "user", text: sent.message }, answer],
          left,
        );
    },
    onError: (error, sent) => {
      toast.error(error.message);
      // Nothing was added to the chat, so the words go back in the box.
      if (sent.generation === useFarmerChat.getState().generation)
        setText((typed) => typed || sent.message);
    },
  });

  // "New chat" or a logout while waiting: that answer no longer belongs here.
  const busy = ask.isPending && ask.variables?.generation === generation;

  function send(message: string) {
    const trimmed = message.trim().slice(0, 500);
    if (!trimmed || busy) return;
    setText("");
    newest();
    ask.mutate({
      message: trimmed,
      generation: useFarmerChat.getState().generation,
    });
  }

  // Never show a chat that belongs to the person who used this browser before.
  const shown = owner === user.id ? entries : [];
  const started = busy || photo.looking || shown.length > 0;

  // The box is rebuilt when the first message moves it to the bottom.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the box is rebuilt
  useEffect(() => {
    if (typing.current) input.current?.focus();
    typing.current = false;
  }, [started]);

  const composer = (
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
      tool={<PhotoButton onClick={addPhoto} disabled={photo.looking} />}
      placeholder="Say what to do"
    />
  );

  if (!started)
    return (
      <>
        <ChatHeader />
        <FarmerStart
          composer={composer}
          onSend={send}
          onPhoto={addPhoto}
          left={left}
        />
        {photo.input}
      </>
    );

  const latest = shown.findLast(
    (entry): entry is FarmerAnswer => entry.role === "assistant",
  );

  return (
    <>
      <ChatHeader />
      <main className="flex min-h-0 flex-1">
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div className="flex shrink-0 items-center justify-between gap-2.5 border-b px-4 py-1">
            <h1 className="truncate text-sm font-bold">Today on your farm</h1>
            <button
              type="button"
              className={outline}
              onClick={() => {
                useFarmerChat.getState().clear();
                useFarmerChat.getState().setOwner(user.id);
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
              {shown.map((entry) => {
                if (entry.role === "user")
                  return <Bubble key={entry.id}>{entry.text}</Bubble>;
                if (entry.role === "draft")
                  return <DraftCard key={entry.id} entry={entry} />;
                return (
                  <Says key={entry.id} text={entry.message}>
                    {entry.orders.map((order) => (
                      <FarmerOrderCard key={order.id} order={order} />
                    ))}
                    {entry.changes.map((change, index) => (
                      <ChangeCard
                        key={change.product.id}
                        entryId={entry.id}
                        index={index}
                        change={change}
                        done={entry.done[index]}
                      />
                    ))}
                    {entry.products.length > 0 && (
                      <ProductRows products={entry.products} />
                    )}
                    {entry.sales && <SalesCard sales={entry.sales} />}
                  </Says>
                );
              })}
              {busy && (
                <>
                  <Bubble>{ask.variables?.message}</Bubble>
                  <Says text="Looking at your farm…" />
                </>
              )}
              {photo.looking && <Says text="Looking at your photo…" />}
            </div>
          </div>
          <div className="mx-auto flex w-full max-w-170 shrink-0 flex-col gap-2 px-3 pb-2 pt-1.5">
            <div className="flex gap-2 overflow-x-auto [scrollbar-width:none]">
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
              <button
                type="button"
                className={outline}
                disabled={photo.looking}
                onClick={addPhoto}
              >
                Add a product
              </button>
              <Link href="/dashboard/farmer/products" className={outline}>
                Edit a product
              </Link>
              <button
                type="button"
                className={outline}
                disabled={busy}
                onClick={() => send("My sales")}
              >
                My sales
              </button>
              <Link href="/dashboard/farmer/location" className={outline}>
                Farm location
              </Link>
            </div>
            {composer}
            <p className="text-center text-xs text-muted-foreground">
              Nothing changes until you press the button.
              {left !== null && ` ${left} messages left today.`}
            </p>
          </div>
        </div>
        {wide && <FarmerColumn />}
      </main>
      {photo.input}
    </>
  );
}
