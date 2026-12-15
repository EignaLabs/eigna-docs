import { Arrow } from "@/components/icons/Icon";
import { Link, useRoute } from "@/lib/router";
import { neighbours, pageLabel } from "@/lib/routes";
import { cn } from "@/lib/utils";

/** The way on: the page before and the page after, in reading order. */
export function PageNav() {
  const { pathname } = useRoute();
  const { previous, next } = neighbours(pathname);
  return (
    <nav aria-label="Previous and next page" data-index="skip" className="mt-[var(--chapter)] grid border-t border-line sm:grid-cols-2">
      {([previous, next] as const).map((href, i) =>
        href ? (
          <Link
            key={href}
            href={href}
            className={cn(
              "group grid gap-1.5 py-7 transition-colors duration-200",
              i === 1 ? "border-line max-sm:border-t sm:justify-items-end sm:border-l sm:pl-8 sm:text-right" : "sm:pr-8",
              i === 1 && !previous && "sm:col-start-2",
            )}
          >
            <span className="mb-1 text-[13px] text-faint">{i === 0 ? "Previous" : "Next"}</span>
            <span className={cn("inline-flex items-center gap-3 text-[19px] leading-snug font-light tracking-[-0.014em] text-soft transition-colors duration-200 group-hover:text-ink", i === 0 && "flex-row-reverse justify-end")}>
              <span className="cap">{pageLabel(href)}</span>
              <Arrow className={i === 0 ? "rotate-180 transition-transform duration-400 group-hover:-translate-x-1" : "arrow-in"} />
            </span>
          </Link>
        ) : (
          <span key={i} className="max-sm:hidden" />
        ),
      )}
    </nav>
  );
}
