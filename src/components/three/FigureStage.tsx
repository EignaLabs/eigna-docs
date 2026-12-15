import { useEffect, useRef, useState } from "react";
import { Figure } from "@/components/brand/Brand";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

const loadFigure = () => import("@/components/three/figure");

/** Phones and tablets draw a lighter figure, and only once the page has loaded and gone quiet. */
const isLight = () => window.matchMedia("(pointer: coarse)").matches || window.innerWidth < 768;

const whenQuiet = () =>
  new Promise<void>((resolve) => {
    const idle = () => (window.requestIdleCallback ? window.requestIdleCallback(() => resolve(), { timeout: 1500 }) : window.setTimeout(resolve, 200));
    if (document.readyState === "complete") idle();
    else window.addEventListener("load", idle, { once: true });
  });

/** The docs figure in three dimensions: the symbol made of pages. Without WebGL the flat symbol stands in. */
export function FigureStage({ className }: { className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const figure = useRef<ReturnType<Awaited<ReturnType<typeof loadFigure>>["mountFigure"]> | null>(null);
  const theme = useTheme();
  const wanted = useRef(theme);
  wanted.current = theme;
  const [mode, setMode] = useState<"waiting" | "webgl" | "flat">("waiting");

  useEffect(() => {
    let gone = false;
    const light = isLight();
    (light ? whenQuiet() : Promise.resolve())
      .then(loadFigure)
      .then(({ mountFigure }) => {
        if (gone || !host.current) return;
        figure.current = mountFigure(host.current, { theme: wanted.current, light });
        setMode("webgl");
      })
      .catch(() => {
        if (!gone) setMode("flat");
      });
    return () => {
      gone = true;
      figure.current?.dispose();
      figure.current = null;
    };
  }, []);
  useEffect(() => figure.current?.setTheme(theme), [theme]);

  return (
    <div className={cn("figure-stage", className)} data-mode={mode} aria-hidden="true">
      <div ref={host} className="figure-stage-canvas" />
      {mode === "flat" ? <Figure className="absolute inset-0 m-auto h-[70%] w-auto text-ink" /> : null}
    </div>
  );
}
