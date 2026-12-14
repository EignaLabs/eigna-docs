import { useSyncExternalStore } from "react";

/** What the reader chose. "system" follows the device. */
export type ThemeChoice = "system" | "dark" | "light";
export type DocsTheme = "dark" | "light";

const STORAGE_KEY = "eigna-docs-theme";
const LIGHT = "(prefers-color-scheme: light)";

/** Runs in the document head before the first paint, so a chosen mode never flashes. */
export const THEME_SCRIPT = `(function(){var r=document.documentElement,c=null;try{c=localStorage.getItem("${STORAGE_KEY}")}catch(e){}if(c!=="light"&&c!=="dark")c=null;r.setAttribute("data-theme",c||(matchMedia("${LIGHT}").matches?"light":"dark"));if(!matchMedia("(prefers-reduced-motion: reduce)").matches)r.classList.add("motion")})()`;

const listeners = new Set<() => void>();
const emit = () => {
  for (const fn of listeners) fn();
};

function readChoice(): ThemeChoice {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    // Without storage the device decides.
  }
  return "system";
}

const resolve = (choice: ThemeChoice): DocsTheme =>
  choice === "system" ? (window.matchMedia(LIGHT).matches ? "light" : "dark") : choice;

function paint(theme: DocsTheme): void {
  document.documentElement.setAttribute("data-theme", theme);
  emit();
}

export function watchDeviceTheme(): () => void {
  const media = window.matchMedia(LIGHT);
  const follow = () => {
    if (readChoice() === "system") paint(resolve("system"));
  };
  media.addEventListener("change", follow);
  return () => media.removeEventListener("change", follow);
}

/**
 * Sets the mode. Given the place of the switch, the new mode opens from there through one crossing of the Eigna
 * symbol; without view transitions, or with reduced motion, it changes at once.
 */
export function chooseTheme(choice: ThemeChoice, from?: { x: number; y: number }): void {
  try {
    if (choice === "system") window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, choice);
  } catch {
    // The mode still applies to this page.
  }
  const next = resolve(choice);
  const root = document.documentElement;
  const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (next === root.getAttribute("data-theme") || !from || still || !document.startViewTransition) {
    paint(next);
    return;
  }
  const { x, y } = from;
  root.style.setProperty("--mx", `${x}px`);
  root.style.setProperty("--my", `${y}px`);
  root.style.setProperty("--mr", `${Math.max(x, window.innerWidth - x) + Math.max(y, window.innerHeight - y)}px`);
  root.classList.add("mode-turn");
  void document
    .startViewTransition(() => paint(next))
    .finished.finally(() => root.classList.remove("mode-turn"));
}

const subscribe = (fn: () => void) => {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
};

export const useTheme = (): DocsTheme =>
  useSyncExternalStore(
    subscribe,
    () => (document.documentElement.getAttribute("data-theme") === "light" ? "light" : "dark"),
    () => "dark",
  );

export const useThemeChoice = (): ThemeChoice =>
  useSyncExternalStore(subscribe, readChoice, () => "system");
