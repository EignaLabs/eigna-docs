import { ArrowLeft, Download, Search, ShieldAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { restReference } from "@/lib/data";
import { normalizePathname } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { EndpointCard } from "@/components/reference/EndpointCard";

interface RestApiPageProps {
  pathname: string;
  onNavigate: (href: string) => void;
}

export function RestApiPage({ pathname, onNavigate }: RestApiPageProps) {
  const path = normalizePathname(pathname);
  const singleOpMatch = path.match(/^\/api-reference\/op\/([a-z0-9-]+)$/);
  const focusedOpId = singleOpMatch?.[1] ?? null;

  const [selectedTag, setSelectedTag] = useState<string>("all");
  const [filterQuery, setFilterQuery] = useState("");

  const focusedOperation = useMemo(
    () => (focusedOpId ? restReference.operations.find((o) => o.id === focusedOpId) ?? null : null),
    [focusedOpId],
  );

  const filteredOperations = useMemo(() => {
    const q = filterQuery.trim().toLowerCase();
    return restReference.operations.filter((op) => {
      if (selectedTag !== "all" && op.tag !== selectedTag) return false;
      if (!q) return true;
      return `${op.method} ${op.path} ${op.summary} ${op.operationId} ${op.tag} ${op.description}`
        .toLowerCase()
        .includes(q);
    });
  }, [filterQuery, selectedTag]);

  if (focusedOperation) {
    const idx = restReference.operations.findIndex((o) => o.id === focusedOperation.id);
    const prevOp = idx > 0 ? restReference.operations[idx - 1] : null;
    const nextOp = idx >= 0 && idx < restReference.operations.length - 1 ? restReference.operations[idx + 1] : null;

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onNavigate("/api-reference")}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to all {restReference.stats.operationCount} REST endpoints</span>
          </button>
          <Badge variant="accent">{focusedOperation.tag}</Badge>
        </div>

        <EndpointCard
          key={focusedOperation.id}
          operation={focusedOperation}
          schemas={restReference.schemas}
          expandedByDefault
        />

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline pt-5">
          {prevOp ? (
            <button
              type="button"
              onClick={() => onNavigate(`/api-reference/op/${prevOp.id}`)}
              className="rounded-xl border border-hairline bg-surface px-3.5 py-2 text-left text-xs transition-colors hover:border-hairline-strong cursor-pointer"
            >
              <span className="block text-[10px] uppercase tracking-wider text-ink-muted">Previous</span>
              <span className="font-mono font-medium text-ink">
                {prevOp.method} {prevOp.path}
              </span>
            </button>
          ) : (
            <span />
          )}
          {nextOp ? (
            <button
              type="button"
              onClick={() => onNavigate(`/api-reference/op/${nextOp.id}`)}
              className="rounded-xl border border-hairline bg-surface px-3.5 py-2 text-right text-xs transition-colors hover:border-hairline-strong cursor-pointer"
            >
              <span className="block text-[10px] uppercase tracking-wider text-ink-muted">Next</span>
              <span className="font-mono font-medium text-ink">
                {nextOp.method} {nextOp.path}
              </span>
            </button>
          ) : null}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-7">
      <header className="space-y-3 border-b border-hairline pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="sky">OpenAPI 3.1</Badge>
          <Badge variant="default">{restReference.stats.operationCount} Operations</Badge>
          <Badge variant="default">{restReference.stats.pathCount} Paths</Badge>
          <Badge variant="default">{restReference.stats.schemaCount} Schemas</Badge>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          REST API Reference
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-ink-secondary">
          {restReference.summary} Base URL:{" "}
          <code className="rounded border border-hairline bg-surface-subtle px-1.5 py-0.5 font-mono text-xs text-ink">
            {restReference.baseUrl}
          </code>
          . All client responses enforce <code className="font-mono text-xs text-ink">Cache-Control: no-store</code>{" "}
          and strict organization isolation.
        </p>
      </header>

      {/* Explicit no-swagger production gateway notice */}
      <div className="flex flex-col gap-3 rounded-2xl border border-ice-300/30 bg-ice-300/8 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-4.5 w-4.5 shrink-0 text-ice-700 dark:text-ice-300" />
          <p className="text-xs leading-relaxed text-ink-secondary">
            <strong className="font-semibold text-ink">Static Contract Publishing:</strong> The live gateway (
            <code className="font-mono text-ink">api.eigna.ai</code>) intentionally disables{" "}
            <code className="font-mono text-ink">/swagger</code> and{" "}
            <code className="font-mono text-ink">/openapi.json</code>. This reference is compiled directly from
            Eigna&rsquo;s Protobuf contracts and served statically from{" "}
            <code className="font-mono text-ink">docs.eigna.ai/contracts/</code>.
          </p>
        </div>
        <a
          href="/contracts/eigna-public-rest.openapi.json"
          download
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-hairline-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink transition-colors hover:bg-surface-elevated"
        >
          <Download className="h-3.5 w-3.5" />
          <span>OpenAPI JSON</span>
        </a>
      </div>

      {/* Filter bar + domain pills */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-ink-muted" />
          <input
            type="search"
            value={filterQuery}
            onChange={(e) => setFilterQuery(e.target.value)}
            placeholder="Filter by path, method, operationId, or description..."
            aria-label="Filter REST API endpoints"
            className="h-10 w-full rounded-xl border border-hairline bg-surface pr-3 pl-9 text-sm text-ink placeholder:text-ink-muted focus:border-hairline-strong focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedTag("all")}
            className={cn(
              "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
              selectedTag === "all"
                ? "border-hairline-strong bg-surface-elevated text-ink"
                : "border-hairline bg-surface text-ink-secondary hover:text-ink",
            )}
          >
            All ({restReference.stats.operationCount})
          </button>
          {restReference.tags.map((tag) => (
            <button
              key={tag.name}
              type="button"
              onClick={() => setSelectedTag(tag.name)}
              className={cn(
                "rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                selectedTag === tag.name
                  ? "border-hairline-strong bg-surface-elevated text-ink"
                  : "border-hairline bg-surface text-ink-secondary hover:text-ink",
              )}
            >
              {tag.name} ({tag.count})
            </button>
          ))}
        </div>
      </div>

      {/* Endpoint list */}
      <div className="space-y-3">
        {filteredOperations.length === 0 ? (
          <div className="rounded-2xl border border-hairline bg-surface p-8 text-center text-sm text-ink-muted">
            No REST endpoints match &ldquo;{filterQuery}&rdquo;.
          </div>
        ) : (
          filteredOperations.map((op) => (
            <EndpointCard
              key={op.id}
              operation={op}
              schemas={restReference.schemas}
              onSelectOperation={(opId) => onNavigate(`/api-reference/op/${opId}`)}
            />
          ))
        )}
      </div>

      {/* Common PQ Error Codes */}
      <section className="space-y-3 pt-4">
        <h2 className="text-lg font-semibold tracking-tight text-ink">Common Gateway &amp; PQ Auth Error Codes</h2>
        <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
          <table className="w-full min-w-[520px] border-collapse text-left text-xs">
            <thead className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">HTTP Status</th>
                <th className="px-4 py-3 font-semibold">Error Code</th>
                <th className="px-4 py-3 font-semibold">Meaning</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-ink-secondary">
              {[
                ["401", "EIGNA_ERR_SIG_VERIFY_FAILED", "Either Ed25519 or ML-DSA-87 PoP signature failed verification."],
                ["401", "EIGNA_ERR_TIMESTAMP_OUT_OF_WINDOW", "X-Eigna-PQ-Timestamp fell outside the allowed 300s clock-skew window."],
                ["401", "EIGNA_ERR_REPLAY_DETECTED", "The (key_id, nonce) tuple was already consumed."],
                ["403", "EIGNA_ERR_IDENTITY_MISMATCH", "Fingerprint, canonical URI, or associated data binding did not match."],
                ["426", "EIGNA_ERR_UNSUPPORTED_SUITE", "Request advertised an unknown or downgraded cryptographic suite."],
              ].map(([status, code, meaning]) => (
                <tr key={code}>
                  <td className="px-4 py-3 font-mono font-medium text-ink">{status}</td>
                  <td className="px-4 py-3 font-mono text-ink">{code}</td>
                  <td className="px-4 py-3">{meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
