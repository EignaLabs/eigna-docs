import { useDeferredValue, useEffect, useMemo, useState } from "react";
import type { IconName } from "@/components/icons/eigna-line";
import { TOP_TABS } from "@/lib/routes";
import { type DocSection, isQuestion, loadSections, search, START_HITS, termsOf } from "@/lib/search";
import type { TopTabId } from "@/lib/types";

/** One line of a result list: a page or a section to open, or the question handed to the assistant. */
export interface SearchRowData {
  kind: "page" | "ask";
  href: string;
  icon: IconName | "ask";
  name: string;
  text: string;
  method?: string;
  group: string;
}

/**
 * The search the dialog and the start page share: what was typed, the rows it finds, and the row the keys are on.
 * The index loads the first time `active` turns true.
 */
export function useDocsSearch({ active, tab = "all", limit }: { active: boolean; tab?: TopTabId | "all"; limit?: number }) {
  const [sections, setSections] = useState<DocSection[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [at, setAt] = useState(0);
  const looked = useDeferredValue(query.trim());

  useEffect(() => {
    if (!active || sections) return;
    setFailed(false);
    loadSections().then(setSections, () => setFailed(true));
  }, [active, sections]);

  const terms = useMemo(() => termsOf(looked, isQuestion(looked)), [looked]);
  const rows = useMemo<SearchRowData[]>(() => {
    if (!looked) return START_HITS.map((h) => ({ ...h, kind: "page", group: "" }));
    const asked: SearchRowData = { kind: "ask", href: "", icon: "ask", name: looked, text: "", group: "" };
    const question = isQuestion(looked);
    const most = limit ?? (question ? 7 : 14);
    const hits = sections ? search(sections, looked, { tab, natural: question, limit: most }) : [];
    const found = (hits.length || !sections ? hits : search(sections, looked, { tab, natural: true, limit: Math.min(6, most) })).map(
      (h): SearchRowData => ({
        kind: "page",
        href: h.section.path,
        icon: h.icon,
        name: h.name,
        text: h.text,
        method: h.method,
        group: TOP_TABS.find((t) => t.id === h.tab)?.label ?? "",
      }),
    );
    return question ? [asked, ...found] : [...found, asked];
  }, [looked, sections, tab, limit]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: a new search starts at its first row
  useEffect(() => setAt(0), [looked, tab]);

  const move = (step: 1 | -1) => setAt((i) => (i + step + rows.length) % rows.length);
  const loading = Boolean(looked) && !sections && !failed;
  const empty = Boolean(looked) && (failed || (sections !== null && rows.length === 1));

  return { query, setQuery, looked, rows, terms, at, setAt, move, loading, empty, failed };
}
