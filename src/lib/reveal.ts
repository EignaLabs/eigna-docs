import { useEffect } from "react";

/**
 * Reveals what carries data-reveal as it is scrolled into view, once. Rows of a data-reveal="rows" list arrive one
 * after another. What is already above the fold when a page is opened further down is shown without a delay.
 */
export function useReveals(key: string) {
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new page brings new elements
  useEffect(() => {
    const root = document.documentElement;
    if (!root.classList.contains("motion")) return;
    const seen = new WeakSet<Element>();
    const show = (el: Element) => {
      if (el.getAttribute("data-reveal") === "rows") {
        Array.from(el.children).forEach((row, i) => {
          (row as HTMLElement).style.setProperty("--i", String(Math.min(i, 12)));
        });
      }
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
    const scan = () => {
      for (const el of document.querySelectorAll("[data-reveal]:not(.is-in)")) {
        if (seen.has(el)) continue;
        seen.add(el);
        io.observe(el);
      }
    };
    scan();
    // Parts that load later (reference data, a filter result) join as they appear.
    const mo = new MutationObserver(scan);
    const main = document.getElementById("main-content");
    if (main) mo.observe(main, { childList: true, subtree: true });
    return () => {
      io.disconnect();
      mo.disconnect();
    };
  }, [key]);
}
