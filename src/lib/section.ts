import { useSyncExternalStore } from "react";

/**
 * The section someone chose by a link. It stays the one being read while the page scrolls there, and also when the page
 * ends before the section can reach the top. Their own scrolling hands it back to the position on the page.
 */
let chosen: string | null = null;
const listeners = new Set<() => void>();
const tell = () => {
  for (const listener of listeners) listener();
};

const SCROLL_KEYS = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
const release = (event: Event) => {
  if (event instanceof KeyboardEvent && !SCROLL_KEYS.has(event.key)) return;
  choose(null);
};
const RELEASE_ON = ["wheel", "touchmove", "keydown"] as const;

export function choose(id: string | null) {
  if (id === chosen) return;
  chosen = id;
  for (const type of RELEASE_ON) {
    if (id) window.addEventListener(type, release, { passive: true });
    else window.removeEventListener(type, release);
  }
  tell();
}

export function useChosenSection(): string | null {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    () => chosen,
    () => null,
  );
}
