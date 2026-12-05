import { ExternalLink, Package, ShieldCheck, Terminal } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "@/components/ui/code-block";

const RUST_INSTALL = `cargo add eigna-sdk buffa@0.9.2 tokio --features tokio/full`;

const RUST_QUICKSTART = `use buffa::MessageView;
use eigna_sdk::{
    EignaClient,
    proto::eigna::v1::{ChatMessage, CreateChatCompletionRequest, EventEnvelopeView},
};

#[tokio::main]
async fn main() -> Result<(), eigna_sdk::Error> {
    // Supports Bearer tokens (EIGNA_API_KEY) or replay-safe eigna_pq1_... Proof-of-Possession
    let client = EignaClient::builder()
        .base_url("https://api.eigna.ai")
        .pq_key_from_env("EIGNA_PQ_KEY")?
        .build()?;

    let req = CreateChatCompletionRequest {
        model: "eigna://org/acme_01/model/coding-v1".into(),
        messages: vec![ChatMessage {
            role: "user".into(),
            content: "Review our post-quantum replay store settings.".into(),
            ..Default::default()
        }],
        ..Default::default()
    };

    let completion = client.create_chat_completion(&req).await?;
    println!("{completion:?}");

    // Zero-copy WebSocket frame inspection with buffa 0.9.2 MessageView
    let mut ws = client.connect_realtime(&["organization.events"]).await?;
    if let Some(frame) = ws.next_binary().await? {
        let view = EventEnvelopeView::decode_view(&frame)?;
        println!("org={} seq={}", view.org_id, view.sequence);
    }
    Ok(())
}`;

const TS_INSTALL = `pnpm add @eigna/sdk`;

const TS_QUICKSTART = `import { EignaClient, connectEignaRealtime } from "@eigna/sdk";

// 1. REST client with eigna:// PQ Proof-of-Possession signing (Ed25519 + ML-DSA-87)
const client = new EignaClient({
  baseUrl: "https://api.eigna.ai",
  pqKey: process.env.EIGNA_PQ_KEY!,
});

const reply = await client.createChatCompletion({
  body: {
    model: "eigna://org/acme_01/model/coding-v1",
    messages: [{ role: "user", content: "Summarize the deployment checklist." }],
  },
});
console.log(reply);

// 2. Typed WebSocket realtime event stream over wss://api.eigna.ai/v1/ws
const stream = await connectEignaRealtime({
  url: "wss://api.eigna.ai/v1/ws",
  pqKey: process.env.EIGNA_PQ_KEY!,
  channels: ["organization.events"],
});

for await (const envelope of stream) {
  console.log(envelope.sequence, envelope.event);
}`;

const PY_INSTALL = `uv add eigna-sdk`;

const PY_QUICKSTART = `import asyncio
import os
from eigna_sdk import EignaClient, EignaRealtimeClient

# 1. REST inference with local Ed25519 + ML-DSA-87 X-Eigna-PQ-Auth signing
client = EignaClient(
    base_url="https://api.eigna.ai",
    pq_key=os.environ["EIGNA_PQ_KEY"],
)

response = client.create_chat_completion(
    body={
        "model": "eigna://org/acme_01/model/coding-v1",
        "messages": [{"role": "user", "content": "Summarize the deployment checklist."}],
    }
)
print(response)

# 2. Async WebSocket event stream over wss://api.eigna.ai/v1/ws
async def watch_events() -> None:
    async with EignaRealtimeClient(
        url="wss://api.eigna.ai/v1/ws",
        pq_key=os.environ["EIGNA_PQ_KEY"],
    ) as ws:
        await ws.subscribe(["organization.events"])
        async for env in ws:
            print(env.sequence, env.event_type)

asyncio.run(watch_events())`;

export function SdksPage() {
  return (
    <div className="space-y-9">
      <header className="space-y-3 border-b border-hairline pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="emerald">EignaLabs/eigna-sdks</Badge>
          <Badge variant="default">Rust · buffa 0.9.2</Badge>
          <Badge variant="default">TypeScript · @eigna/sdk</Badge>
          <Badge variant="default">Python · eigna-sdk</Badge>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Official SDKs
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-ink-secondary">
          All official Eigna SDKs are generated directly from the verified{" "}
          <code className="font-mono text-ink">eigna.v1</code> Protobuf contracts and ship first-class support for REST
          endpoints, <code className="font-mono text-ink">/v1/ws</code> realtime streams, and local{" "}
          <code className="font-mono text-ink">eigna://</code> post-quantum Proof-of-Possession signing.
        </p>
        <div className="pt-1">
          <a
            href="https://github.com/EignaLabs/eigna-sdks"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-hairline-strong bg-surface px-3 text-xs font-medium text-ink transition-colors hover:bg-surface-elevated"
          >
            <Package className="h-3.5 w-3.5" />
            <span>View EignaLabs/eigna-sdks on GitHub</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </header>

      {/* Shared capabilities banner */}
      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: "Local PQ Signing",
            desc: "Raw eigna_pq1_... credentials stay on your host. Every SDK computes Ed25519 + ML-DSA-87 SHA-384 PoP headers locally.",
          },
          {
            icon: Terminal,
            title: "Zero Drift from Protobuf",
            desc: "Types compile straight from eigna-v1.binpb so REST payloads and WebSocket envelopes match api.eigna.ai byte for byte.",
          },
          {
            icon: Package,
            title: "Zero-Copy Rust Views",
            desc: "The Rust SDK uses buffa 0.9.2 MessageView decoding for minimal-allocation WebSocket frame processing.",
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-xl border border-hairline bg-surface p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-ink">
                <Icon className="h-4 w-4 text-ice-500" />
                <span>{item.title}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{item.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Rust */}
      <section id="rust" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Rust (eigna-sdk)</h2>
          <Badge variant="amber">buffa 0.9.2</Badge>
        </div>
        <CodeBlock title="Install" language="bash" code={RUST_INSTALL} />
        <CodeBlock title="REST + WebSockets + PQ Auth (Rust)" language="rust" code={RUST_QUICKSTART} />
      </section>

      {/* TypeScript */}
      <section id="typescript" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-semibold tracking-tight text-ink">TypeScript (@eigna/sdk)</h2>
          <Badge variant="sky">ESM + Strict Types</Badge>
        </div>
        <CodeBlock title="Install (pnpm)" language="bash" code={TS_INSTALL} />
        <CodeBlock title="REST + WebSockets + PQ Auth (TypeScript)" language="ts" code={TS_QUICKSTART} />
      </section>

      {/* Python */}
      <section id="python" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Python (eigna-sdk)</h2>
          <Badge variant="emerald">Async &amp; Typed</Badge>
        </div>
        <CodeBlock title="Install (uv)" language="bash" code={PY_INSTALL} />
        <CodeBlock title="REST + WebSockets + PQ Auth (Python)" language="python" code={PY_QUICKSTART} />
      </section>
    </div>
  );
}
