import { ExternalLink, Package, ShieldCheck, Terminal } from "lucide-react";
import { protoReference, realtimeReference, restReference } from "@/lib/data";
import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "@/components/ui/code-block";

const RUST_INSTALL = `cargo add eigna-sdk buffa tokio --features tokio/full`;

const RUST_QUICKSTART = `use buffa::{Message, MessageView};
use eigna_sdk::{
    AsyncApiChannel, EignaClient, EignaClientConfig, OperationCallParams, proto,
};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    // Authenticate with your organization API key over TLS 1.3
    let client = EignaClient::new(EignaClientConfig {
        bearer_token: Some(std::env::var("EIGNA_API_KEY")?),
        ..Default::default()
    });

    // 1. Call any public REST operation on api.eigna.ai
    let models = client
        .operations()
        .list_models(OperationCallParams::default())
        .await?;
    println!("Models: {models}");

    // 2. Zero-copy Protobuf v3 decoding with buffa MessageView
    let req = proto::CreateChatCompletionRequest {
        model: "eigna://org/acme_01/model/coding-v1".into(),
        messages: vec![proto::ChatMessage {
            role: "user".into(),
            content: "Summarize the latest deployment checklist.".into(),
            ..Default::default()
        }],
        ..Default::default()
    };
    let wire = req.encode_to_vec();
    let view = proto::__buffa::view::CreateChatCompletionRequestView::decode_view(&wire)?;
    assert_eq!(view.model, "eigna://org/acme_01/model/coding-v1");

    // 3. Subscribe to realtime organization events over wss://api.eigna.ai/v1/ws
    let mut realtime = client.connect_realtime().await?;
    realtime
        .subscribe_channel(AsyncApiChannel::OrganizationEventsToken, None)
        .await?;
    Ok(())
}`;

const TS_INSTALL = `pnpm add @eigna/sdk`;

const TS_QUICKSTART = `import { EignaClient } from "@eigna/sdk";

// 1. Initialize with your organization API key
const client = new EignaClient({
  baseUrl: "https://api.eigna.ai",
  apiKey: process.env.EIGNA_API_KEY,
});

// 2. Call public REST operations
const models = await client.operations.listModels();
const reply = await client.operations.createChatCompletion({
  body: {
    model: "eigna://org/acme_01/model/coding-v1",
    messages: [{ role: "user", content: "Summarize the deployment checklist." }],
  },
});
console.log(models, reply);

// 3. Create and list Meeting Notes (audio discarded immediately on server)
const note = await client.createMeetingNote({
  title: "Weekly product review",
  participants: ["Omar", "Ana"],
  transcript: "Confirmed release checklist and public API guide.",
});
console.log(note.id, note.audio_discarded);

// 4. Stream realtime inference events over wss://api.eigna.ai/v1/ws
const realtime = client.realtime();
realtime.channels.organizationEventsToken({
  onMessage: (frame) => console.log("token frame:", frame),
});
realtime.connect();`;

const PY_INSTALL = `uv add eigna-sdk`;

const PY_QUICKSTART = `import os
from eigna_sdk import EignaClient

# 1. Initialize with your organization API key (zero runtime dependencies)
client = EignaClient(
    base_url="https://api.eigna.ai",
    api_key=os.environ.get("EIGNA_API_KEY"),
)

# 2. Call public REST operations
models = client.operations.list_models()
reply = client.operations.create_chat_completion(
    json_body={
        "model": "eigna://org/acme_01/model/coding-v1",
        "messages": [{"role": "user", "content": "Summarize the deployment checklist."}],
    }
)
print(models, reply)

# 3. Create and list Meeting Notes (audio discarded immediately on server)
note = client.create_meeting_note(
    {
        "title": "Weekly product review",
        "participants": ["Omar", "Ana"],
        "transcript": "Confirmed release checklist and public API guide.",
    }
)
print(note.id, note.audio_discarded)`;

export function SdksPage() {
  return (
    <div className="space-y-9">
      <header className="space-y-3 border-b border-hairline pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="mineral">EignaLabs/eigna-sdks</Badge>
          <Badge variant="default">Rust · eigna-sdk</Badge>
          <Badge variant="default">TypeScript · @eigna/sdk</Badge>
          <Badge variant="default">Python · eigna-sdk</Badge>
        </div>
        <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">
          Official SDKs
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-ink-secondary">
          Official Eigna SDKs compile locally from the verified{" "}
          <code className="font-mono text-ink">eigna.v1</code> public Protobuf contracts (
          {protoReference.stats.protoFileCount} <code className="font-mono text-ink">.proto</code> files,{" "}
          {restReference.stats.operationCount} REST operations, Meeting Notes CRUD, and{" "}
          {realtimeReference.stats.channelCount} WebSocket channels) with automatic{" "}
          <code className="font-mono text-ink">Idempotency-Key</code> headers and bounded retries.
        </p>
        <div className="pt-1">
          <a
            href="https://github.com/EignaLabs/eigna-sdks"
            target="_blank"
            rel="noreferrer"
            className="inline-flex h-8 items-center gap-1.5 rounded-full border border-hairline-strong bg-surface px-3.5 text-xs font-normal text-ink transition-colors hover:bg-surface-elevated"
          >
            <Package className="h-3.5 w-3.5" />
            <span>View EignaLabs/eigna-sdks on GitHub</span>
            <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </header>

      <div className="grid gap-3 sm:grid-cols-3">
        {[
          {
            icon: ShieldCheck,
            title: "Bearer auth over TLS 1.3",
            desc: "Every SDK authenticates with Authorization: Bearer EIGNA_API_KEY over TLS 1.3 with built-in request integrity.",
          },
          {
            icon: Terminal,
            title: "Idempotent retries built in",
            desc: "Mutating POST, PUT, PATCH, and DELETE calls attach UUID v4 Idempotency-Key headers and retry transient 429 and 5xx errors.",
          },
          {
            icon: Package,
            title: "Zero-copy Rust views",
            desc: `The Rust SDK compiles all ${protoReference.stats.protoFileCount} public .proto files with buffa for zero-copy MessageView decoding on /v1/ws.`,
          },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <div key={item.title} className="rounded-[4px] border border-hairline bg-surface p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-ink">
                <Icon className="h-4 w-4 text-ice-700 dark:text-ice-300" />
                <span>{item.title}</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{item.desc}</p>
            </div>
          );
        })}
      </div>

      <section id="rust" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-normal tracking-tight text-ink">Rust (eigna-sdk)</h2>
          <Badge variant="sand">buffa</Badge>
        </div>
        <CodeBlock title="Install" language="bash" code={RUST_INSTALL} />
        <CodeBlock title="REST, Protobuf zero-copy views, and WebSockets (Rust)" language="rust" code={RUST_QUICKSTART} />
      </section>

      <section id="typescript" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-normal tracking-tight text-ink">TypeScript (@eigna/sdk)</h2>
          <Badge variant="ice">Zero runtime dependencies</Badge>
        </div>
        <CodeBlock title="Install (pnpm)" language="bash" code={TS_INSTALL} />
        <CodeBlock title="REST, Meeting Notes, and WebSockets (TypeScript)" language="ts" code={TS_QUICKSTART} />
      </section>

      <section id="python" className="scroll-mt-20 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xl font-normal tracking-tight text-ink">Python (eigna-sdk)</h2>
          <Badge variant="mineral">Python 3.10+ stdlib</Badge>
        </div>
        <CodeBlock title="Install (uv)" language="bash" code={PY_INSTALL} />
        <CodeBlock title="REST and Meeting Notes (Python)" language="python" code={PY_QUICKSTART} />
      </section>
    </div>
  );
}
