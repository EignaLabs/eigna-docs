import { createContext, memo, useContext, useId, useMemo, useState } from "react";
import { CopyButton } from "@/components/ui/CopyButton";
import { SlidingThumb } from "@/components/ui/SlidingThumb";
import { normalizeLanguage, tokenize } from "@/lib/highlight";
import { pickLanguage, useLanguage } from "@/lib/language";
import { cn } from "@/lib/utils";

export interface CodeTab {
  id: string;
  label: string;
  language?: string;
  code: string;
}

interface CodeBlockProps {
  code?: string;
  language?: string;
  title?: string;
  tabs?: CodeTab[];
  /** Set when the tabs are programming languages: the choice then holds for every example of the site. */
  languages?: boolean;
  maxHeight?: number;
  className?: string;
}

/** Set by the index generator: every tab of an example is written out, so the search and the assistant know them all. */
export const EveryTab = createContext(false);

export const CodeLines = memo(function CodeLines({ code, language, title }: { code: string; language: string; title?: string }) {
  const lang = normalizeLanguage(language);
  const lines = useMemo(() => code.replace(/\n$/, "").split("\n").map((line) => tokenize(line, lang)), [code, lang]);
  return (
    <pre className="code m-0 w-max min-w-full py-[18px]" data-code={title ?? ""} data-lang={lang}>
      <code>
        {lines.map((tokens, i) => (
          // biome-ignore lint/suspicious/noArrayIndexKey: a line is its place
          <span key={i} className="code-line">
            {/* biome-ignore lint/suspicious/noArrayIndexKey: a token is its place */}
            {tokens.map((t, k) => (t.tint ? <span key={k} className={`tk-${t.tint}`}>{t.text}</span> : t.text))}
            {tokens.length === 1 && !tokens[0].text ? " " : null}
          </span>
        ))}
      </code>
    </pre>
  );
});

export function CodeBlock({ code = "", language = "text", title, tabs, languages, maxHeight = 520, className }: CodeBlockProps) {
  const preferred = useLanguage();
  const everyTab = useContext(EveryTab);
  const [own, setOwn] = useState(0);
  const id = useId();

  const wanted = languages ? (tabs?.findIndex((t) => t.id === preferred) ?? -1) : own;
  const at = wanted < 0 ? 0 : wanted;
  const shown = tabs?.[at] ?? { id: "only", label: title ?? "", language, code };

  if (everyTab) return (tabs ?? [shown]).map((t) => <CodeLines key={t.id} code={t.code} language={t.language ?? t.label} title={t.label} />);

  return (
    <div className={cn("overflow-hidden rounded-[18px] bg-raised light:bg-raised-2 inset-ring inset-ring-line light:inset-ring-transparent", className)}>
      <div className="flex items-center justify-between gap-3 border-b border-line py-1.5 pr-2 pl-2">
        {tabs ? (
          <div role="tablist" aria-label={title ?? "Examples"} className="scroll-none relative flex min-w-0 items-center overflow-x-auto">
            <SlidingThumb watch={at} />
            {tabs.map((tab, i) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                id={`${id}-${tab.id}`}
                aria-selected={i === at}
                aria-controls={`${id}-panel`}
                tabIndex={i === at ? 0 : -1}
                data-on={i === at ? "" : undefined}
                onClick={() => (languages ? pickLanguage(tab.id) : setOwn(i))}
                onKeyDown={(e) => {
                  const step = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
                  if (!step) return;
                  e.preventDefault();
                  const to = (i + step + tabs.length) % tabs.length;
                  if (languages) pickLanguage(tabs[to].id);
                  else setOwn(to);
                  (e.currentTarget.parentElement?.querySelectorAll("[role=tab]")[to] as HTMLElement | undefined)?.focus();
                }}
                className={cn(
                  "relative h-9 shrink-0 rounded-[10px] border-0 bg-transparent px-3 text-[13.5px] whitespace-nowrap transition-colors duration-200",
                  i === at ? "text-ink" : "text-faint hover:text-ink",
                )}
              >
                <span className="cap block">{tab.label}</span>
              </button>
            ))}
          </div>
        ) : (
          <p className="cap-line flex-1 pl-3.5 text-[13.5px] text-soft">{title}</p>
        )}
        <CopyButton text={shown.code} className="max-xs:[&>span]:sr-only" />
      </div>
      {/* biome-ignore lint/a11y/noNoninteractiveTabindex: a scrolling region has to be reachable by keyboard */}
      <div key={shown.id} id={`${id}-panel`} role={tabs ? "tabpanel" : undefined} aria-labelledby={tabs ? `${id}-${shown.id}` : undefined} tabIndex={0} className="code-scroll scroll-thin code-in" style={{ maxHeight }}>
        <CodeLines code={shown.code} language={shown.language ?? shown.label} />
      </div>
    </div>
  );
}
