import { useEffect } from "react";

/** Whether the page as the server wrote it has been taken over yet. Its first screen is never hidden again. */
let hydrated = false;
/** What the reader saw of the page as the server wrote it, noted before the page is taken over. */
const firstScreen = new WeakSet<Element>();

/**
 * Notes what is in view on the page as it was served. Called once, before hydration: while React takes the page over
 * it may hide parts for a moment, so what is in view can only be measured before.
 */
export function rememberFirstScreen() {
  const height = window.innerHeight;
  for (const el of document.querySelectorAll("[data-reveal]")) {
    const { top, bottom } = el.getBoundingClientRect();
    if (top < height && bottom > 0) firstScreen.add(el);
  }
}

/**
 * Reveals what carries data-reveal as it is scrolled into view, once. Rows of a data-reveal="rows" list arrive one
 * after another. Nothing is hidden before the script runs: on the page as it first loads, what is already in view
 * stays as it is (so the largest text paints at once), and only what lies below waits for its entrance. Pages opened
 * later, and parts that load later, make their entrance wherever they are.
 */
export function useReveals(key: string) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new page brings new elements
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("motion")) return;
    const first = !hydrated;
    hydrated = true;
    const seen = new WeakSet<Element>();
    const show = (el: Element) => {
      if (el.getAttribute("data-reveal") === "rows") {
        Array.from(el.children).forEach((row, i) => {
          (row as HTMLElement).style.setProperty("--i", String(Math.min(i, 12)));
        });
      }
      el.classList.remove("reveal-wait");
      el.classList.add("is-in");
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting && entry.boundingClientRect.top > 0) continue;
          show(entry.target);
          io.unobserve(entry.target);
        }
      },
      { rootMargin: "0px 0px -7% 0px" },
    );
    const scan = (initial: boolean) => {
      for (const el of document.querySelectorAll("[data-reveal]:not(.is-in)")) {
        if (seen.has(el)) continue;
        seen.add(el);
        if (initial && firstScreen.has(el)) {
          el.classList.add("is-in");
          continue;
        }
        el.classList.add("reveal-wait");
        io.observe(el);
      }
    };
    scan(first);
    // Parts that load later (reference data, a filter result) join as they appear.
    const mo = new MutationObserver(() => scan(false));
    const main = document.getElementById("main-content");
    if (main) mo.observe(main, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [key]);
}
