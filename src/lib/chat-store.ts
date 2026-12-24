import { create } from "zustand";
import type { Basket } from "./ai";
import type { AnswerEntry, Entry } from "./chat";

type Chat = {
  entries: Entry[];
  left: number | null;
  owner: string | null;
  /** Goes up on every clear, so an answer still on its way is dropped. */
  generation: number;
  add: (generation: number, entries: Entry[], left: number) => void;
  replaceBasket: (entryId: string, index: number, basket: Basket) => void;
  startCheckout: (entryId: string, index: number) => void;
  setPlaced: (entryId: string, index: number, orderId: string) => void;
  /** Empties the chat when somebody else is using this browser. */
  setOwner: (userId: string) => void;
  clear: () => void;
};

const change = (
  entries: Entry[],
  id: string,
  update: (entry: AnswerEntry) => Partial<AnswerEntry>,
) =>
  entries.map((entry) =>
    entry.id === id && entry.role === "assistant"
      ? { ...entry, ...update(entry) }
      : entry,
  );

const empty = (state: Chat) => ({
  entries: [],
  left: null,
  generation: state.generation + 1,
});

// Kept in memory only: a reload or a logout clears it.
export const useChat = create<Chat>()((set) => ({
  entries: [],
  left: null,
  owner: null,
  generation: 0,
  add: (generation, added, left) =>
    set((state) =>
      generation === state.generation
        ? { entries: [...state.entries, ...added], left }
        : state,
    ),
  replaceBasket: (entryId, index, basket) =>
    set(({ entries }) => ({
      entries: change(entries, entryId, (entry) => ({
        baskets: entry.baskets.map((old, i) => (i === index ? basket : old)),
      })),
    })),
  // One unfinished form at a time. Orders already placed keep their cards.
  startCheckout: (entryId, index) =>
    set(({ entries }) => ({
      entries: entries.map((entry) =>
        entry.role === "assistant"
          ? { ...entry, checkoutIndex: entry.id === entryId ? index : null }
          : entry,
      ),
    })),
  setPlaced: (entryId, index, orderId) =>
    set(({ entries }) => ({
      entries: change(entries, entryId, (entry) => ({
        placed: { ...entry.placed, [index]: orderId },
      })),
    })),
  setOwner: (owner) =>
    set((state) =>
      state.owner === owner
        ? state
        : state.owner === null
          ? { owner }
          : { owner, ...empty(state) },
    ),
  clear: () => set((state) => ({ owner: null, ...empty(state) })),
}));
