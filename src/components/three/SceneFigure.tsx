import { type KeyboardEvent, type ReactNode, useEffect, useId, useRef, useState } from "react";
import type { SceneBuilder, StageHandle } from "@/components/three/engine";
import { CodeLines } from "@/components/ui/code-block";
import { SlidingThumb } from "@/components/ui/SlidingThumb";
import { useTheme } from "@/lib/theme";
import { cn } from "@/lib/utils";

export interface FigureMode {
  id: string;
  label: string;
  title: string;
  note: string;
  /** What is really sent, as code, or what stands on both sides of a border. */
  code?: { language: string; text: string };
  sides?: [label: string, value: ReactNode][];
}

export interface FigureLabel {
  anchor: string;
  title: string;
  text?: string;
  /** The modes this label belongs to; without it the label is always on. */
  modes?: number[];
  align?: "center" | "left";
}

export interface SceneFigureProps {
  name: string;
  description: string;
  modes: FigureMode[];
  labels: FigureLabel[];
  load: () => Promise<SceneBuilder>;
  /** The mode shown first. */
  initial?: number;
  /** Width by height of the stage on a wide page. */
  ratio?: number;
}

/**
 * A 3D figure with its modes: the set turns towards the chosen one, and the panel below shows what is really sent.
 * The 3D code is fetched when the figure comes near the screen. Without WebGL the words stand alone.
 */
export function SceneFigure({ name, description, modes, labels, load, initial = 0, ratio = 1.9 }: SceneFigureProps) {
  const [at, setAt] = useState(initial);
  const [state, setState] = useState<"waiting" | "ready" | "flat">("waiting");
  const theme = useTheme();
  const host = useRef<HTMLDivElement>(null);
  const labelElements = useRef(new Map<string, HTMLElement>());
  const stage = useRef<StageHandle | null>(null);
  const wanted = useRef({ at, theme });
  wanted.current = { at, theme };
  const id = useId();
  const mode = modes[at];

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    let gone = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        Promise.all([import("@/components/three/engine"), load()])
          .then(([{ mountStage }, build]) => {
            if (gone) return;
            stage.current = mountStage(el, build, {
              mode: wanted.current.at,
              modes: modes.length,
              theme: wanted.current.theme,
              labels: labelElements.current,
              onReady: () => setState("ready"),
            });
          })
          .catch(() => {
            if (!gone) setState("flat");
          });
      },
      { rootMargin: "500px 0px" },
    );
    io.observe(el);
    return () => {
      gone = true;
      io.disconnect();
      stage.current?.dispose();
      stage.current = null;
    };
  }, [load, modes.length]);

  useEffect(() => stage.current?.setMode(at), [at]);
  useEffect(() => stage.current?.setTheme(theme), [theme]);

  const onKeyDown = (e: KeyboardEvent<HTMLButtonElement>) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (at + step + modes.length) % modes.length;
    setAt(next);
    (e.currentTarget.parentElement?.querySelectorAll("[role=tab]")[next] as HTMLElement | undefined)?.focus();
  };

  return (
    <figure className="scene mt-10 mb-0" data-reveal="" aria-label={name}>
      <div role="tablist" aria-label={name} className="scroll-none relative z-[2] mx-auto flex w-fit max-w-full overflow-x-auto rounded-[15px] bg-fill p-1">
        <SlidingThumb watch={at} className="rounded-[11px]" />
        {modes.map((m, i) => (
          <button
            key={m.id}
            type="button"
            role="tab"
            id={`${id}-${m.id}`}
            aria-selected={i === at}
            aria-controls={`${id}-panel`}
            tabIndex={i === at ? 0 : -1}
            data-on={i === at ? "" : undefined}
            onClick={() => setAt(i)}
            onKeyDown={onKeyDown}
            className={cn("relative h-10 shrink-0 rounded-[11px] border-0 bg-transparent px-4 text-[14.5px] whitespace-nowrap transition-colors duration-200 max-sm:px-3.5 max-sm:text-[14px]", i === at ? "text-ink" : "text-faint hover:text-ink")}
          >
            <span className="cap block">{m.label}</span>
          </button>
        ))}
      </div>

      <div ref={host} className="scene-stage" style={{ ["--ratio" as string]: ratio }} data-state={state} role="img" aria-label={description}>
        <span className="scene-light" aria-hidden="true" />
        {labels.map((label) => {
          const on = !label.modes || label.modes.includes(at);
          return (
            <span
              key={label.anchor}
              ref={(el) => {
                if (el) labelElements.current.set(label.anchor, el);
                else labelElements.current.delete(label.anchor);
              }}
              className="scene-label"
              data-align={label.align ?? "center"}
              data-dim={on ? undefined : ""}
            >
              <span>
                <b>{label.title}</b>
                {label.text ? <i>{label.text}</i> : null}
              </span>
            </span>
          );
        })}
      </div>

      <figcaption className="relative z-[2]">
        <div key={mode.id} id={`${id}-panel`} role="tabpanel" aria-labelledby={`${id}-${mode.id}`} className="scene-words grid grid-cols-[minmax(0,1fr)] items-start gap-x-12 gap-y-6 border-t border-line pt-7 md:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
          <div>
            <p className="t-h3 text-ink">{mode.title}</p>
            <p className="t-small mt-2">{mode.note}</p>
          </div>
          {mode.code ? (
            <div className="code-scroll scroll-thin rounded-[16px] bg-raised light:bg-raised-2 inset-ring inset-ring-line light:inset-ring-transparent">
              <CodeLines code={mode.code.text} language={mode.code.language} />
            </div>
          ) : null}
          {mode.sides ? (
            <dl className="m-0">
              {mode.sides.map(([label, value]) => (
                <div key={label} className="grid gap-x-6 gap-y-1 border-line py-3.5 first:pt-0 not-first:border-t sm:grid-cols-[150px_minmax(0,1fr)]">
                  <dt className="text-[14px] leading-[1.6] text-faint">{label}</dt>
                  <dd className="m-0 text-[15px] leading-[1.6] text-ink">{value}</dd>
                </div>
              ))}
            </dl>
          ) : null}
        </div>
      </figcaption>
    </figure>
  );
}
