import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/lib/router";

/** Comes up once a screen has been read. Its outline fills as you go, so it also says how far down you are. */
export function BackToTop({ hidden }: { hidden: boolean }) {
  const [down, setDown] = useState(false);
  const ring = useRef<SVGRectElement>(null);
  const shown = down && !hidden;

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight;
      setDown(window.scrollY > window.innerHeight * 0.9);
      ring.current?.style.setProperty("stroke-dashoffset", String(1 - Math.min(1, Math.max(0, max > 0 ? window.scrollY / max : 0))));
    };
    const ask = () => {
      frame ||= requestAnimationFrame(update);
    };
    ask();
    window.addEventListener("scroll", ask, { passive: true });
    window.addEventListener("resize", ask);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", ask);
      window.removeEventListener("resize", ask);
    };
  }, []);

  return (
    <button
      type="button"
      className="dock-btn to-top"
      data-shown={shown ? "" : undefined}
      onClick={() => window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? "auto" : "smooth" })}
      aria-label="Back to the top"
      tabIndex={shown ? 0 : -1}
      aria-hidden={!shown}
    >
      <svg className="to-top-ring" viewBox="0 0 52 52" aria-hidden="true">
        <rect ref={ring} x="0.75" y="0.75" width="50.5" height="50.5" rx="15.25" pathLength={1} />
      </svg>
      <svg className="to-top-arrow" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth={1.5} aria-hidden="true">
        <path d="M8 13.5V2.5M3.5 7 8 2.5 12.5 7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </button>
  );
}
