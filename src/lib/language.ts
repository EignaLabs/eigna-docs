import { useSyncExternalStore } from "react";

/**
 * The language a reader picked in one example is the one every other example opens with, on this page and the next.
 */
const KEY = "eigna-docs-language";
const listeners = new Set<() => void>();

const read = (): string | null => {
  try {
    return window.localStorage.getItem(KEY);
  } catch {
    return null;
  }
};

export function pickLanguage(id: string): void {
  try {
    window.localStorage.setItem(KEY, id);
  } catch {
    return;
  }
  for (const fn of listeners) fn();
}

export const useLanguage = (): string | null =>
  useSyncExternalStore(
    (fn) => {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    read,
    () => null,
  );
