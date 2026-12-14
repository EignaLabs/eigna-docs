import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";

const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * The soft fill behind the chosen item of a list. There is one of it, and it slides to the next item instead of
 * jumping. The chosen item carries data-on; the list is the positioned parent of this element.
 */
export function SlidingThumb({ watch, className }: { watch: unknown; className?: string }) {
  const self = useRef<HTMLSpanElement>(null);
  const [box, setBox] = useState<{ x: number; y: number; w: number; h: number } | null>(null);
  const [moving, setMoving] = useState(false);
  const first = useRef(true);

  // biome-ignore lint/correctness/useExhaustiveDependencies: the chosen item is the reason to measure again
  useBrowserLayoutEffect(() => {
    const root = self.current?.parentElement;
    if (!root) return;
    const measure = () => {
      const on = root.querySelector<HTMLElement>("[data-on]");
      if (!on || !on.offsetParent) {
        setBox(null);
        return;
      }
      const a = root.getBoundingClientRect();
      const b = on.getBoundingClientRect();
      setBox({ x: b.left - a.left + root.scrollLeft, y: b.top - a.top + root.scrollTop, w: b.width, h: b.height });
    };
    measure();
    // The first place is taken at once, every later one is travelled to.
    if (first.current) {
      first.current = false;
      requestAnimationFrame(() => requestAnimationFrame(() => setMoving(true)));
    }
    const ro = new ResizeObserver(measure);
    ro.observe(root);
    return () => ro.disconnect();
  }, [watch]);

  return (
    <span
      ref={self}
      aria-hidden="true"
      className={cn("pointer-events-none absolute top-0 left-0 rounded-[10px] bg-fill-2", className)}
      style={{
        width: box?.w ?? 0,
        height: box?.h ?? 0,
        opacity: box ? 1 : 0,
        transform: `translate(${box?.x ?? 0}px, ${box?.y ?? 0}px)`,
        transition: moving
          ? "transform 520ms var(--ease-out), width 520ms var(--ease-out), height 520ms var(--ease-out), opacity 240ms"
          : "none",
      }}
    />
  );
}
