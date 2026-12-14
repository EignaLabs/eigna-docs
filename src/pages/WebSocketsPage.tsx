import { ArrowLeft, Download, Radio, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { realtimeReference } from "@/lib/data";
import { normalizePathname } from "@/lib/routes";
import type { RealtimeChannel } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge, methodBadgeVariant } from "@/components/ui/badge";
import { CodeBlock } from "@/components/ui/code-block";
import { SchemaTree } from "@/components/reference/SchemaTree";

interface WebSocketsPageProps {
  pathname: string;
  onNavigate: (href: string) => void;
}

const WS_CONNECT_TS = `import { EignaClient } from "@eigna/sdk";

// Authenticate with Bearer or X-Eigna-PQ-Auth headers over TLS 1.3 (X25519MLKEM768)
const client = new EignaClient({
  baseUrl: "https://api.eigna.ai",
  apiKey: process.env.EIGNA_API_KEY,
  pqAuthHeader: process.env.EIGNA_PQ_AUTH,
});

const realtime = client.realtime();
let lastSequence = 0n;

realtime.channels.organizationEventsToken({
  onMessage: (frame) => {
    const seq = BigInt(frame.sequence ?? 0);
    if (seq <= lastSequence) return; // enforce monotonic ordering
    lastSequence = seq;
    console.log(frame.org_id, seq, frame);
  },
});

realtime.connect();`;

const WS_CONNECT_PY = `import os
from eigna_sdk import EignaClient

client = EignaClient(
    base_url="https://api.eigna.ai",
    api_key=os.environ.get("EIGNA_API_KEY"),
    pq_auth_header=os.environ.get("EIGNA_PQ_AUTH"),
)

# Inspect canonical realtime channel metadata and connect via WebSocket client
print(client.realtime_url())`;

const WS_CONNECT_RUST = `use buffa::MessageView;
use eigna_sdk::proto::__buffa::view::EventEnvelopeView;

/// Zero-copy binary Protobuf frame decoding on wss://api.eigna.ai/v1/ws
pub fn decode_ws_frame(bytes: &[u8], last_seq: &mut u64) -> Result<(), buffa::DecodeError> {
    let envelope = EventEnvelopeView::decode_view(bytes)?;
    if envelope.sequence <= *last_seq {
        return Ok(()); // ignore duplicate sequence numbers on reconnect
    }
    *last_seq = envelope.sequence;
    println!("org={} seq={}", envelope.org_id, envelope.sequence);
    Ok(())
}`;

function ChannelCard({
  channel,
  expandedByDefault = false,
  onSelect,
}: {
  channel: RealtimeChannel;
  expandedByDefault?: boolean;
  onSelect?: (id: string) => void;
}) {
  const [open, setOpen] = useState(expandedByDefault);
  const dirBadge = channel.direction === "publish" ? "PUB" : "SUB";

  return (
    <article
      id={channel.id}
      className="scroll-mt-20 overflow-hidden rounded-[4px] border border-hairline bg-surface transition-colors hover:border-hairline-strong"
    >
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={methodBadgeVariant(dirBadge)}>{dirBadge}</Badge>
            {expandedByDefault ? (
              <h1 className="break-all font-mono text-lg font-medium text-ink sm:text-xl">{channel.channel}</h1>
            ) : (
              <code className="break-all font-mono text-[13px] font-medium text-ink">{channel.channel}</code>
            )}
            <Badge variant="default">{channel.eventType}</Badge>
          </div>
          <p className="text-xs leading-relaxed text-ink-secondary">{channel.summary}</p>
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          <code className="rounded-[3px] border border-hairline bg-canvas px-2 py-0.5 font-mono text-[11px] text-ink-secondary">
            {channel.protoMessage}
          </code>
          {!expandedByDefault ? (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="rounded-full border border-hairline bg-canvas px-3 py-1 text-xs font-normal text-ink hover:border-hairline-strong cursor-pointer"
            >
              {open ? "Hide" : "Inspect"}
            </button>
          ) : null}
          {onSelect && !expandedByDefault ? (
            <button
              type="button"
              onClick={() => onSelect(channel.id)}
              className="rounded-full border border-hairline px-3 py-1 text-xs font-normal text-ink-secondary hover:border-hairline-strong hover:text-ink cursor-pointer"
            >
              Permalink
            </button>
          ) : null}
        </div>
      </div>

      {open ? (
        <div className="grid gap-6 border-t border-hairline bg-surface-subtle/35 p-4 sm:p-5 xl:grid-cols-12">
          <div className="min-w-0 space-y-3 xl:col-span-6">
            <h4 className="text-xs font-medium text-ink-muted">
              Payload schema ({channel.shortMessage})
            </h4>
            <div className="rounded-[4px] border border-hairline bg-canvas px-3.5 py-1.5">
              <SchemaTree schema={channel.schema} schemas={realtimeReference.schemas} />
            </div>
          </div>
          <div className="min-w-0 space-y-4 xl:col-span-6">
            <CodeBlock
              title="Proto3 JSON frame"
              language="json"
              code={JSON.stringify(channel.exampleFrame, null, 2)}
              maxHeightClass="max-h-[240px]"
            />
            <CodeBlock
              tabs={[
                { id: "ts", label: "TypeScript", language: "ts", code: channel.snippets.typescript },
                { id: "py", label: "Python", language: "python", code: channel.snippets.python },
                { id: "rs", label: "Rust (buffa decode_view)", language: "rust", code: channel.snippets.rust },
              ]}
            />
          </div>
        </div>
      ) : null}
    </article>
  );
}

export function WebSocketsPage({ pathname, onNavigate }: WebSocketsPageProps) {
  const path = normalizePathname(pathname);
  const channelMatch = path.match(/^\/websockets\/([a-z0-9-]+)$/);
  const focusedId = channelMatch?.[1] ?? null;
  const [groupFilter, setGroupFilter] = useState<"all" | "Organization Events" | "Session Control">("all");

  const focusedChannel = useMemo(
    () => (focusedId ? realtimeReference.channels.find((c) => c.id === focusedId) ?? null : null),
    [focusedId],
  );

  const visibleChannels = useMemo(() => {
    if (groupFilter === "all") return realtimeReference.channels;
    return realtimeReference.channels.filter((c) => c.group === groupFilter);
  }, [groupFilter]);

  if (focusedChannel) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onNavigate("/websockets")}
            className="inline-flex items-center gap-1.5 text-xs font-normal text-ink-secondary hover:text-ink cursor-pointer"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to all {realtimeReference.stats.channelCount} WebSocket channels</span>
          </button>
          <Badge variant="ice">{focusedChannel.group}</Badge>
        </div>

        <ChannelCard channel={focusedChannel} expandedByDefault />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header className="space-y-3 border-b border-hairline pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="mineral">AsyncAPI 3.0</Badge>
          <Badge variant="default">{realtimeReference.stats.channelCount} channels</Badge>
          <Badge variant="default">Protobuf and Proto3 JSON</Badge>
        </div>
        <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">
          WebSockets (<code className="font-mono">/v1/ws</code>) and realtime streams
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-ink-secondary">
          {realtimeReference.description} Connect directly to{" "}
          <code className="rounded-[3px] border border-hairline bg-surface px-1.5 py-0.5 font-mono text-xs text-ink">
            {realtimeReference.transport.url}
          </code>{" "}
          using binary Protobuf (<code className="font-mono text-xs text-ink">realtime.proto</code>) or canonical
          proto3 JSON.
        </p>
      </header>

      <section className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {[
          ["Endpoint", [realtimeReference.transport.url]],
          ["Heartbeat / idle timeout", [`${realtimeReference.transport.heartbeatIntervalSeconds}s / ${realtimeReference.transport.idleTimeoutSeconds}s`]],
          ["Max control frame", [`${realtimeReference.transport.maxFrameBytes} bytes`]],
          ["Wire encodings", realtimeReference.transport.contentTypes],
        ].map(([label, lines]) => (
          <div key={label as string} className="rounded-[4px] border border-hairline bg-surface p-3.5">
            <div className="text-xs font-medium text-ink-muted">{label as string}</div>
            <div className="mt-1 space-y-0.5 font-mono text-xs font-normal text-ink">
              {(lines as string[]).map((line) => (
                <div key={line} className="break-words">
                  {line}
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-normal tracking-tight text-ink">Connecting, ordering, and reconnects</h2>
          <div className="flex flex-wrap gap-2">
            <a
              href="/contracts/eigna-realtime.asyncapi.json"
              download
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3 py-1 text-xs font-normal text-ink hover:border-hairline-strong"
            >
              <Download className="h-3.5 w-3.5" />
              <span>AsyncAPI JSON</span>
            </a>
            <a
              href="/contracts/proto/eigna/v1/realtime.proto"
              download
              className="inline-flex items-center gap-1.5 rounded-full border border-hairline bg-surface px-3 py-1 text-xs font-normal text-ink hover:border-hairline-strong"
            >
              <Download className="h-3.5 w-3.5" />
              <span>realtime.proto</span>
            </a>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-[4px] border border-hairline bg-surface p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-ink">
              <ShieldCheck className="h-4 w-4 text-mineral-700 dark:text-mineral-300" />
              <span>Authentication</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              Send <code className="font-mono text-ink">Authorization: Bearer &lt;key&gt;</code> or replay-safe{" "}
              <code className="font-mono text-ink">X-Eigna-PQ-Auth</code> headers during the WebSocket upgrade handshake.
            </p>
          </div>
          <div className="rounded-[4px] border border-hairline bg-surface p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-ink">
              <Radio className="h-4 w-4 text-ice-700 dark:text-ice-300" />
              <span>Monotonic sequence tracking</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              Every <code className="font-mono text-ink">EventEnvelope</code> carries a strictly increasing{" "}
              <code className="font-mono text-ink">sequence</code> counter per gateway process. Drop frames with{" "}
              <code className="font-mono text-ink">sequence &lt;= last_seen</code> during reconnect replay.
            </p>
          </div>
          <div className="rounded-[4px] border border-hairline bg-surface p-4">
            <div className="flex items-center gap-2 text-xs font-medium text-ink">
              <Radio className="h-4 w-4 text-sand-700 dark:text-sand-300" />
              <span>Heartbeat and backoff</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">
              Expect <code className="font-mono text-ink">session.heartbeat</code> every{" "}
              {realtimeReference.transport.heartbeatIntervalSeconds}s. Reconnect with jittered exponential backoff if no
              frame arrives within {realtimeReference.transport.idleTimeoutSeconds}s.
            </p>
          </div>
        </div>

        <CodeBlock
          tabs={[
            { id: "ts", label: "TypeScript", language: "ts", code: WS_CONNECT_TS },
            { id: "py", label: "Python", language: "python", code: WS_CONNECT_PY },
            { id: "rs", label: "Rust (buffa decode_view)", language: "rust", code: WS_CONNECT_RUST },
          ]}
        />
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-normal tracking-tight text-ink">
          Envelope contract (<code className="font-mono text-lg">{realtimeReference.envelope.protoMessage}</code>)
        </h2>
        <div className="rounded-[4px] border border-hairline bg-surface px-4 py-2">
          <SchemaTree schema={realtimeReference.envelope.schema} schemas={realtimeReference.schemas} />
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-xl font-normal tracking-tight text-ink">
            Channels and event variants ({realtimeReference.stats.channelCount})
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {(["all", "Organization Events", "Session Control"] as const).map((grp) => (
              <button
                key={grp}
                type="button"
                onClick={() => setGroupFilter(grp)}
                className={cn(
                  "rounded-full border px-3 py-1 text-xs font-normal transition-colors cursor-pointer",
                  groupFilter === grp
                    ? "border-hairline-strong bg-surface-elevated text-ink"
                    : "border-hairline bg-surface text-ink-secondary hover:text-ink",
                )}
              >
                {grp === "all" ? `All (${realtimeReference.stats.channelCount})` : grp}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-3">
          {visibleChannels.map((ch) => (
            <ChannelCard key={ch.id} channel={ch} onSelect={(id) => onNavigate(`/websockets/${id}`)} />
          ))}
        </div>
      </section>
    </div>
  );
}
