import { ArrowLeft, Download, Search, ShieldAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { restReference } from "@/lib/data";
import { normalizePathname } from "@/lib/routes";
import { cn } from "@/lib/utils";
import { Badge, methodBadgeVariant } from "@/components/ui/badge";
import { CodeBlock } from "@/components/ui/code-block";
import { EndpointCard } from "@/components/reference/EndpointCard";

interface RestApiPageProps {
  pathname: string;
  onNavigate: (href: string) => void;
}

const MEETING_NOTES_CRUD_CURL = `# 1. Create a structured meeting note (transcribes optional base64 audio, discards raw audio immediately)
curl -X POST "https://api.eigna.ai/v1/meetings/notes" \\
  -H "Authorization: Bearer $EIGNA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Weekly sync","participants":["Omar","Ana"],"transcript":"Ship docs update today."}'

# 2. List meeting notes scoped to your org_id and user_id (limit 1..100, default 50)
curl -X GET "https://api.eigna.ai/v1/meetings/notes?limit=25" \\
  -H "Authorization: Bearer $EIGNA_API_KEY"

# 3. Fetch or delete a single note
curl -X GET "https://api.eigna.ai/v1/meetings/notes/$NOTE_ID" -H "Authorization: Bearer $EIGNA_API_KEY"
curl -X DELETE "https://api.eigna.ai/v1/meetings/notes/$NOTE_ID" -H "Authorization: Bearer $EIGNA_API_KEY"`;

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
            className="inline-flex items-center gap-1.5 text-xs font-normal text-ink-secondary hover:text-ink cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to all {restReference.stats.operationCount} REST endpoints</span>
          </button>
          <Badge variant="ice">{focusedOperation.tag}</Badge>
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
              className="rounded-[4px] border border-hairline bg-surface px-3.5 py-2 text-left text-xs transition-colors hover:border-hairline-strong cursor-pointer"
            >
              <span className="block text-[11px] text-ink-muted">Previous</span>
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
              className="rounded-[4px] border border-hairline bg-surface px-3.5 py-2 text-right text-xs transition-colors hover:border-hairline-strong cursor-pointer"
            >
              <span className="block text-[11px] text-ink-muted">Next</span>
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
          <Badge variant="ice">OpenAPI 3.1</Badge>
          <Badge variant="default">{restReference.stats.operationCount} operations</Badge>
          <Badge variant="default">{restReference.stats.pathCount} paths</Badge>
          <Badge variant="default">{restReference.stats.schemaCount} schemas</Badge>
        </div>
        <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">
          REST API reference
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-ink-secondary">
          {restReference.summary} Base URL:{" "}
          <code className="rounded-[3px] border border-hairline bg-surface px-1.5 py-0.5 font-mono text-xs text-ink">
            {restReference.baseUrl}
          </code>
          . All client responses enforce <code className="font-mono text-xs text-ink">Cache-Control: no-store</code>{" "}
          and organization isolation.
        </p>
      </header>

      {/* Static contract publishing notice */}
      <div className="flex flex-col gap-3 rounded-[4px] border border-ice-700/30 bg-ice-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-ice-300/30 dark:bg-ice-300/10">
        <div className="flex items-start gap-3">
          <ShieldAlert className="mt-0.5 h-4.5 w-4.5 shrink-0 text-ice-700 dark:text-ice-300" />
          <p className="text-xs leading-relaxed text-ink-secondary">
            <strong className="font-medium text-ink">Static contract publishing.</strong> The live gateway (
            <code className="font-mono text-ink">api.eigna.ai</code>) disables{" "}
            <code className="font-mono text-ink">/swagger</code> and{" "}
            <code className="font-mono text-ink">/openapi.json</code>. This reference compiles directly from
            Eigna&rsquo;s verified Protobuf contracts and is served statically from{" "}
            <code className="font-mono text-ink">docs.eigna.ai/contracts/</code>.
          </p>
        </div>
        <a
          href="/contracts/eigna-public-rest.openapi.json"
          download
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-hairline-strong bg-canvas px-3.5 py-1.5 text-xs font-normal text-ink transition-colors hover:bg-surface"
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
            className="h-10 w-full rounded-[4px] border border-hairline bg-surface pr-3 pl-9 text-sm text-ink placeholder:text-ink-muted focus:border-hairline-strong focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setSelectedTag("all")}
            className={cn(
              "rounded-full border px-3 py-1 text-xs font-normal transition-colors cursor-pointer",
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
                "rounded-full border px-3 py-1 text-xs font-normal transition-colors cursor-pointer",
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
          <div className="rounded-[4px] border border-hairline bg-surface p-8 text-center text-sm text-ink-muted">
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

      {/* Live Meeting Notes CRUD endpoints (shipped in gateway and EignaLabs/eigna-sdks) */}
      <section className="space-y-3 pt-4">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-lg font-normal tracking-tight text-ink">
            Meeting Notes endpoints (<code className="font-mono text-base">/v1/meetings/notes</code>)
          </h2>
          <Badge variant="mineral">Live on api.eigna.ai and SDKs</Badge>
        </div>
        <p className="text-xs leading-relaxed text-ink-secondary">
          Bot-free meeting capture routes are live on <code className="font-mono text-ink">api.eigna.ai</code> and
          supported in TypeScript, Python, and Rust SDKs. Audio input is transcribed and discarded immediately (
          <code className="font-mono text-ink">audio_discarded: true</code>); text notes are stored segmented by{" "}
          <code className="font-mono text-ink">org_id</code> and <code className="font-mono text-ink">user_id</code>.
        </p>
        <div className="overflow-x-auto rounded-[4px] border border-hairline bg-surface">
          <table className="w-full min-w-[520px] border-collapse text-left text-xs">
            <thead className="border-b border-hairline bg-surface-subtle text-xs text-ink-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">Method</th>
                <th scope="col" className="px-4 py-3 font-medium">Path</th>
                <th scope="col" className="px-4 py-3 font-medium">Purpose</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-ink-secondary">
              {[
                ["POST", "/v1/meetings/notes", "Transcribe optional base64 audio (up to 25 MiB) or text transcript and save structured notes."],
                ["GET", "/v1/meetings/notes", "List meeting notes for the authenticated user and organization (query limit 1..100)."],
                ["GET", "/v1/meetings/notes/{note_id}", "Fetch one stored meeting note record by ID."],
                ["DELETE", "/v1/meetings/notes/{note_id}", "Delete a meeting note and return deleted confirmation."],
              ].map(([method, route, desc]) => (
                <tr key={`${method}-${route}`}>
                  <td className="px-4 py-2.5">
                    <Badge variant={methodBadgeVariant(method)}>{method}</Badge>
                  </td>
                  <td className="px-4 py-2.5 font-mono font-medium text-ink">{route}</td>
                  <td className="px-4 py-2.5">{desc}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <CodeBlock title="Meeting Notes CRUD (cURL)" language="bash" code={MEETING_NOTES_CRUD_CURL} />
      </section>

      {/* Common PQ Error Codes */}
      <section className="space-y-3 pt-4">
        <h2 className="text-lg font-normal tracking-tight text-ink">Common gateway and PQ auth error codes</h2>
        <div className="overflow-x-auto rounded-[4px] border border-hairline bg-surface">
          <table className="w-full min-w-[520px] border-collapse text-left text-xs">
            <thead className="border-b border-hairline bg-surface-subtle text-xs text-ink-muted">
              <tr>
                <th scope="col" className="px-4 py-3 font-medium">HTTP status</th>
                <th scope="col" className="px-4 py-3 font-medium">Error code</th>
                <th scope="col" className="px-4 py-3 font-medium">Meaning</th>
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
