import { RisingTitle } from "@/components/docs/blocks";
import { Figure } from "@/components/brand/Brand";
import { Icon } from "@/components/icons/Icon";
import { useOpenSearch } from "@/components/layout/search-context";
import { Link } from "@/lib/router";

export function NotFoundPage() {
  const openSearch = useOpenSearch();
  return (
    <div className="shell flex min-h-[calc(100dvh-var(--header))] flex-col items-center justify-center py-20 text-center">
      <Figure className="closing h-[clamp(150px,24vh,230px)] w-auto text-ink" />
      <RisingTitle text="This page is not here." className="t-h1 mt-12" />
      <p className="appear t-lead mt-5 max-w-[28em]" style={{ ["--d" as string]: "220ms" }}>
        The address may be old or mistyped. The search finds every page, endpoint and message.
      </p>
      <div className="appear mt-9 flex flex-wrap justify-center gap-3" style={{ ["--d" as string]: "320ms" }}>
        <button type="button" onClick={openSearch} className="btn btn-solid">
          <Icon name="search" size={18} />
          <span className="cap">Search the docs</span>
        </button>
        <Link href="/" className="btn btn-quiet">
          <span className="cap">Back to the start</span>
        </Link>
      </div>
    </div>
  );
}
