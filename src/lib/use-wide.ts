import { useSyncExternalStore } from "react";

const WIDE = "(min-width: 1024px)";

function subscribe(change: () => void) {
  const media = window.matchMedia(WIDE);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
}

/** True on a computer screen, so only one of two layouts is ever built. */
export const useWide = () =>
  useSyncExternalStore(
    subscribe,
    () => window.matchMedia(WIDE).matches,
    () => false,
  );
