import { create } from "zustand";
import type { FarmerEntry } from "./farmer-chat";

type FarmerChat = {
  entries: FarmerEntry[];
  left: number | null;
  owner: string | null;
  /** Goes up on every clear, so an answer still on its way is dropped. */
  generation: number;
  add: (generation: number, entries: FarmerEntry[], left?: number) => void;
  updateEntry: (
    id: string,
    update: (entry: FarmerEntry) => FarmerEntry,
  ) => void;
  /** Empties the chat when somebody else is using this browser. */
  setOwner: (userId: string) => void;
  clear: () => void;
};

const empty = (state: FarmerChat) => ({
  entries: [],
  left: null,
  generation: state.generation + 1,
});

// Kept in memory only: a reload or a logout clears it.
export const useFarmerChat = create<FarmerChat>()((set) => ({
  entries: [],
  left: null,
  owner: null,
  generation: 0,
  add: (generation, added, left) =>
    set((state) =>
      generation === state.generation
        ? {
            entries: [...state.entries, ...added],
            left: left ?? state.left,
          }
        : state,
    ),
  updateEntry: (id, update) =>
    set(({ entries }) => ({
      entries: entries.map((entry) =>
        entry.id === id ? update(entry) : entry,
      ),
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
