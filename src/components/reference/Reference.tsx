import type { ReactNode } from "react";
import { RisingTitle } from "@/components/docs/blocks";
import { PageActions } from "@/components/docs/PageActions";
import { Arrow, Icon } from "@/components/icons/Icon";
import { CopyGlyph } from "@/components/ui/CopyButton";
import { Method } from "@/components/ui/Method";
import { useCopy } from "@/lib/clipboard";
import { Link } from "@/lib/router";
import { cn } from "@/lib/utils";

/** An address with its method. One press copies the full address. */
export function Address({ method, path, full }: { method: string; path: string; full: string }) {
  const { copied, copy } = useCopy();
  return (
    <button
      type="button"
      onClick={() => copy(full)}
      // The name starts with what the button shows, so it can be called by what is on screen.
      aria-label={`${method} ${path}, copy ${full}`}
      className="group inline-flex min-h-12 max-w-full items-center gap-3.5 rounded-[14px] border-0 bg-fill px-4 py-2.5 text-left transition-colors duration-200 hover:bg-fill-2"
    >
      <span className="flex min-w-0 items-baseline gap-3">
        <Method name={method} className="text-[14px]" />
        <span className="cap min-w-0 text-[16px] leading-snug [overflow-wrap:anywhere] text-ink">{path}</span>
      </span>
      <span className="text-faint transition-colors duration-200 group-hover:text-ink">
        <CopyGlyph copied={copied} />
      </span>
    </button>
  );
}

/**
 * One endpoint, channel or file: what it is on the left, how to call it on the right, where it stays in view. On a
 * phone the example comes right after the head, before the fields.
 */
export function ReferencePage({ title, lead, address, facts, aside, children }: { title: string; lead?: ReactNode; address?: ReactNode; facts: [label: string, value: ReactNode][]; aside: ReactNode; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-x-[clamp(36px,4vw,72px)] xl:grid-cols-[minmax(0,1fr)_minmax(0,clamp(420px,33vw,540px))] xl:grid-rows-[auto_1fr]">
      <header data-page-head="">
        <RisingTitle text={title} className="t-h1 max-w-[14em] [overflow-wrap:anywhere]" />
        {address ? (
          <div className="appear mt-7" style={{ ["--d" as string]: "120ms" }}>
            {address}
          </div>
        ) : null}
        {lead ? (
          <div className="appear t-body mt-6 max-w-[42em] text-[17px]" style={{ ["--d" as string]: "180ms" }}>
            {lead}
          </div>
        ) : null}
        <dl className="appear mt-7 mb-0 flex flex-wrap gap-x-10 gap-y-4" style={{ ["--d" as string]: "240ms" }}>
          {facts.map(([label, value]) => (
            <div key={label}>
              <dt className="text-[13px] text-faint">{label}</dt>
              <dd className="m-0 mt-0.5 text-[15px] [overflow-wrap:anywhere] text-ink">{value}</dd>
            </div>
          ))}
        </dl>
        <div className="appear mt-5" style={{ ["--d" as string]: "280ms" }}>
          <PageActions />
        </div>
      </header>
      <div className="min-w-0 max-xl:mt-10 xl:col-start-2 xl:row-span-2 xl:row-start-1">
        <div
          className="appear scroll-none grid grid-cols-[minmax(0,1fr)] gap-4 xl:sticky xl:top-[calc(var(--header)+28px)] xl:max-h-[calc(100dvh-var(--header)-48px)] xl:overflow-y-auto"
          style={{ ["--d" as string]: "260ms" }}
        >
          {aside}
        </div>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

/** A row of a reference list: method, address, what it does. */
export function ReferenceRow({ href, method, name, text, meta }: { href: string; method?: string; name: string; text: string; meta?: ReactNode }) {
  return (
    <li>
      <Link href={href} className="door group grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-5 gap-y-1 py-[18px] sm:grid-cols-[68px_minmax(0,1.1fr)_minmax(0,1fr)_16px]">
        {method ? <Method name={method} className="text-[13px] max-sm:col-span-2 max-sm:row-start-1" /> : null}
        <span className={cn("text-[16px] leading-snug [overflow-wrap:anywhere] text-ink", !method && "sm:col-span-2")}>{name}</span>
        <span className="text-[15px] leading-snug text-soft transition-colors duration-200 group-hover:text-ink max-sm:col-start-1">{text}</span>
        <Arrow className="translate-x-[-6px] self-center text-ink opacity-0 transition-[opacity,transform] duration-500 ease-out group-hover:translate-x-0 group-hover:opacity-100 max-sm:col-start-2 max-sm:row-span-2 max-sm:row-start-2 max-sm:translate-x-0 max-sm:opacity-50" />
        {meta}
      </Link>
    </li>
  );
}

/** A filter that answers as you type. */
export function FilterField({ value, onChange, label, placeholder }: { value: string; onChange: (next: string) => void; label: string; placeholder: string }) {
  return (
    <div className="relative flex-1">
      <Icon name="search" size={18} className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-faint" />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        aria-label={label}
        placeholder={placeholder}
        className="h-12 w-full appearance-none rounded-[14px] border-0 bg-fill pr-4 pl-12 text-[16px] text-ink transition-colors duration-200 outline-none placeholder:text-faint hover:bg-fill-2 focus:bg-fill-2"
      />
    </div>
  );
}
