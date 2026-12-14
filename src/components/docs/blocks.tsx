import { Children, type ReactNode } from "react";
import { Arrow, Icon, type IconName } from "@/components/icons/Icon";
import { PageActions } from "@/components/docs/PageActions";
import { Link, scrollToId } from "@/lib/router";
import { cn } from "@/lib/utils";

/** A title whose words rise one after another as the page opens. A line break in the text is one on the page. */
export function RisingTitle({ text, className, delay = 0 }: { text: string; className?: string; delay?: number }) {
  let at = 0;
  return (
    <h1 className={className} style={delay ? { ["--d" as string]: `${delay}ms` } : undefined}>
      {text.split("\n").map((line) => (
        <span key={line} className="block">
          {line.split(" ").map((word) => (
            <span key={`${at}-${word}`}>
              <span className="word">
                <span style={{ ["--i" as string]: at++ }}>{word}</span>
              </span>{" "}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}

/** A name, a path or a value in running text. */
export function Term({ children }: { children: ReactNode }) {
  return <code className="term font-sans">{children}</code>;
}

/** The head of a page: its title, what it is about, and the few facts a developer looks for first. */
export function PageHead({ title, children, facts }: { title: string; children: ReactNode; facts?: [label: string, value: ReactNode][] }) {
  return (
    <header data-page-head="">
      <RisingTitle text={title} className="t-h1 max-w-[15em]" />
      <div className="appear t-lead mt-6 max-w-[37em]" style={{ ["--d" as string]: "160ms" }}>
        {children}
      </div>
      <div className="appear mt-7" style={{ ["--d" as string]: "240ms" }}>
        <PageActions />
      </div>
      {facts ? (
        <dl className="appear mt-11 mb-0 grid grid-cols-1 gap-x-8 border-t border-line xs:grid-cols-2 md:flex" style={{ ["--d" as string]: "320ms" }}>
          {facts.map(([label, value]) => (
            <div key={label} className="min-w-0 flex-1 border-line pt-4 pb-1 max-xs:border-b max-xs:pb-4">
              <dt className="text-[13px] text-faint">{label}</dt>
              <dd className="m-0 mt-1 text-[15px] leading-snug [overflow-wrap:anywhere] text-ink">{value}</dd>
            </div>
          ))}
        </dl>
      ) : null}
    </header>
  );
}

/** One chapter of a page. Its heading can be linked to: the link shows on hover and copies itself into the address. */
export function Section({ id, title, lead, children, className, toc = true }: { id: string; title: string; lead?: ReactNode; children?: ReactNode; className?: string; toc?: boolean }) {
  return (
    <section id={id} data-section={title} data-toc={toc ? undefined : "skip"} className={cn("mt-[var(--chapter)] min-w-0", className)}>
      <div data-reveal="">
        <h2 className="t-h2 group max-w-[24em]">
          {title}
          <a
            href={`#${id}`}
            aria-label={`Link to ${title}`}
            data-index="skip"
            onClick={(e) => {
              e.preventDefault();
              window.history.replaceState(null, "", `#${id}`);
              void navigator.clipboard?.writeText(window.location.href);
              scrollToId(id);
            }}
            className="ml-2.5 inline-flex translate-x-[-6px] align-middle text-faint opacity-0 transition-[opacity,transform,color] duration-400 ease-out group-hover:translate-x-0 group-hover:opacity-100 hover:text-ink focus-visible:translate-x-0 focus-visible:opacity-100"
          >
            <Icon name="link" size={18} />
          </a>
        </h2>
        {lead ? <div className="t-body mt-4 max-w-[42em]">{lead}</div> : null}
      </div>
      {children}
    </section>
  );
}

/** Space between the blocks of a section, the same everywhere. */
export function Block({ children, className, reveal = true }: { children: ReactNode; className?: string; reveal?: boolean }) {
  return (
    <div data-reveal={reveal ? "" : undefined} className={cn("mt-8 min-w-0", className)}>
      {children}
    </div>
  );
}

/** A quiet line under a block. */
export function Note({ children, className }: { children: ReactNode; className?: string }) {
  return <p className={cn("mt-5 max-w-[46em] text-[14px] leading-[1.6] text-faint", className)}>{children}</p>;
}

/**
 * A table without a box: hairlines, the first column in ink, a soft light on the row under the cursor. On a narrow
 * column every row becomes a small record, each value under the name of its column.
 */
export function Table({ columns, rows, widths, className }: { columns: string[]; rows: ReactNode[][]; widths?: string; className?: string }) {
  return (
    <div className={cn("doc-table mt-8", className)} data-columns={columns.length} data-reveal="">
      {/* biome-ignore lint/a11y/noRedundantRoles: the stacked layout would drop the table roles */}
      <table role="table" className={widths ? "table-fixed" : undefined}>
        {widths ? (
          <colgroup>
            {widths.split(" ").map((width, i) => (
              <col key={columns[i]} style={{ width }} />
            ))}
          </colgroup>
        ) : null}
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c} scope="col">
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((cells, r) => (
            // biome-ignore lint/suspicious/noArrayIndexKey: the rows of a page never change
            <tr key={r}>
              {cells.map((cell, i) => (
                <td key={columns[i]} data-label={columns[i]}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Steps in order: a light numeral, a title and one thought. */
export function Steps({ steps, columns = 3 }: { steps: { title: string; body: ReactNode; action?: { label: string; href: string } }[]; columns?: 1 | 2 | 3 | 4 }) {
  const wide = { 1: "", 2: "sm:grid-cols-2", 3: "md:grid-cols-3", 4: "sm:grid-cols-2 lg:grid-cols-4" }[columns];
  return (
    <ol className={cn("mt-9 mb-0 grid list-none gap-x-8 p-0", wide)} data-reveal="rows">
      {steps.map((step, i) => (
        <li key={step.title} className={cn("border-t border-line pt-5 pb-9", columns === 1 && "grid gap-x-6 sm:grid-cols-[72px_minmax(0,1fr)]")}>
          <span aria-hidden="true" className="block text-[34px] leading-none font-light tracking-[-0.04em] tabular-nums text-faint">
            {i + 1}
          </span>
          <div className={cn(columns === 1 ? "max-sm:mt-4" : "mt-5")}>
            <h3 className="t-h3">{step.title}</h3>
            <div className="t-small mt-2 max-w-[40em]">{step.body}</div>
            {step.action ? (
              <Link href={step.action.href} className="btn btn-sm btn-quiet mt-5">
                {step.action.label}
                <Arrow />
              </Link>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

/** Points side by side: an icon if it helps, a title, a thought. */
export function Points({ items, columns = 2 }: { items: { title: string; body: ReactNode; icon?: IconName; figure?: string }[]; columns?: 2 | 3 }) {
  return (
    <ul className={cn("mt-9 mb-0 grid list-none gap-x-10 p-0 sm:grid-cols-2", columns === 3 && "lg:grid-cols-3")} data-reveal="rows">
      {items.map((item) => (
        <li key={item.title} className="border-t border-line pt-5 pb-9">
          {item.figure ? <p className="mb-4 text-[34px] leading-none font-light tracking-[-0.04em] text-ink">{item.figure}</p> : null}
          {item.icon ? <Icon name={item.icon} size={24} className="mb-4 text-ink" /> : null}
          <h3 className="t-h3">{item.title}</h3>
          <div className="t-small mt-2 max-w-[38em]">{item.body}</div>
        </li>
      ))}
    </ul>
  );
}

/** Ways into other pages: hairline, icon, title, thought. On hover the hairline fills and the arrow steps forward. */
export function Doors({ items, columns = 3 }: { items: { title: string; body: string; href: string; icon: IconName }[]; columns?: 2 | 3 }) {
  return (
    <ul className={cn("mt-10 mb-0 grid list-none gap-x-10 p-0 sm:grid-cols-2", columns === 3 && "lg:grid-cols-3")} data-reveal="rows">
      {items.map((item) => (
        <li key={item.href}>
          <Link href={item.href} className="door group block h-full pt-6 pb-11">
            <span className="flex items-center justify-between text-faint transition-colors duration-300 group-hover:text-ink">
              <Icon name={item.icon} size={24} className="text-ink" />
              <Arrow className="translate-x-[-8px] opacity-0 transition-[opacity,transform] duration-500 ease-out group-hover:translate-x-0 group-hover:opacity-100" />
            </span>
            <span className="t-h3 mt-5 block text-ink">{item.title}</span>
            <span className="t-small mt-2 block max-w-[34em]">{item.body}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/** Something to know before going on. */
export function Callout({ icon = "info", title, children, action }: { icon?: IconName; title: string; children: ReactNode; action?: ReactNode }) {
  return (
    <aside className="mt-10 flex flex-col gap-5 rounded-[18px] bg-fill p-6 sm:flex-row sm:items-start sm:gap-5 sm:p-7" data-reveal="">
      <Icon name={icon} size={22} className="mt-px text-ink" />
      <div className="min-w-0 flex-1">
        <p className="text-[16px] font-[400] text-ink">{title}</p>
        <div className="t-small mt-1.5 max-w-[44em]">{children}</div>
      </div>
      {action}
    </aside>
  );
}

/** The last line of a page: where to go from here. */
export function Onward({ children }: { children: ReactNode }) {
  return (
    <p className="t-body mt-12 flex flex-wrap gap-x-8 gap-y-3" data-index="skip">
      {Children.map(children, (child) => (child ? <span>{child}</span> : null))}
    </p>
  );
}

export function OnwardLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="group inline-flex items-center gap-2.5 text-[15.5px] text-ink">
      <span className="link-line pb-0.5">{children}</span>
      <Arrow />
    </Link>
  );
}

/** A file to take along. */
export function DownloadLink({ href, children, className }: { href: string; children: ReactNode; className?: string }) {
  return (
    <a href={href} download className={cn("btn btn-sm btn-quiet", className)}>
      <Icon name="import" size={17} />
      {children}
    </a>
  );
}
