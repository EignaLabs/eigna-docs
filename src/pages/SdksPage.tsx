import { Callout, PageHead, Points, Section, Term } from "@/components/docs/blocks";
import { GitHubMark } from "@/components/icons/Icon";
import { CodeBlock } from "@/components/ui/code-block";
import { Link } from "@/lib/router";
import { outline } from "@/lib/outline";

const RUST_INSTALL = `cargo add eigna-sdk buffa tokio --features tokio/full`;

const RUST_QUICKSTART = `use buffa::{Message, MessageView};
use eigna_sdk::{
    AsyncApiChannel, EignaClient, EignaClientConfig, OperationCallParams, proto,
};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    // Pass your one-time eigna_pq1_... key; eigna-sdk signs replay-safe
    // post-quantum proof-of-possession requests automatically over TLS 1.3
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

    // 2. Call hosted MCP and hosted ACP with the same eigna_pq1_... key
    let tools = client.mcp_list_tools().await?;
    let acp = client.acp_status().await?;
    println!("MCP tools: {tools}\\nACP status: {acp}");

    // 3. Zero-copy Protobuf v3 decoding with buffa MessageView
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

    // 4. Subscribe to realtime organization events over wss://api.eigna.ai/v1/ws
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
    <>
      <PageHead
        title="Official SDKs"
        facts={[
          ["Rust", "eigna-sdk"],
          ["TypeScript", "@eigna/sdk"],
          ["Python", "eigna-sdk"],
        ]}
      >
        <p>
          One set of contracts, three languages. Every SDK is built from the <Term>eigna.v1</Term> Protobuf files and covers{" "}
          {outline.stats.operations} REST operations, meeting notes and {outline.stats.channels} WebSocket channels.
        </p>
      </PageHead>

      <Section id="built-in" title="What every SDK does for you">
        <Points
          columns={3}
          items={[
            {
              icon: "key",
              title: "Signs in",
              body: (
                <>
                  Pass a one-time <Term>eigna_pq1_...</Term> key from <Term>app.eigna.ai</Term> or{" "}
                  <Term>eigna auth token</Term>. The Rust SDK signs replay-safe post-quantum proof-of-possession
                  requests over TLS 1.3 automatically.
                </>
              ),
            },
            { icon: "loop", title: "Retries safely", body: <>Calls that change something carry a UUID v4 <Term>Idempotency-Key</Term>, and 429 and 5xx errors are tried again.</> },
            { icon: "schema", title: "Reads without copies", body: <>The Rust SDK compiles all {outline.stats.protoFiles} <Term>.proto</Term> files with buffa, so frames on <Term>/v1/ws</Term> are read in place.</> },
          ]}
        />
      </Section>

      <Section id="rust" title="Rust" lead="REST, hosted MCP and ACP, automatic post-quantum signing, Protobuf views and realtime events.">
        <div className="mt-8 grid gap-4">
          <CodeBlock title="Install" language="bash" code={RUST_INSTALL} />
          <CodeBlock title="First calls in Rust" language="rust" code={RUST_QUICKSTART} maxHeight={640} />
        </div>
      </Section>

      <Section id="typescript" title="TypeScript" lead="No runtime dependencies. REST, meeting notes and realtime events.">
        <div className="mt-8 grid gap-4">
          <CodeBlock title="Install" language="bash" code={TS_INSTALL} />
          <CodeBlock title="First calls in TypeScript" language="ts" code={TS_QUICKSTART} maxHeight={640} />
        </div>
      </Section>

      <Section id="python" title="Python" lead="Python 3.10 or newer, standard library only. REST and meeting notes.">
        <div className="mt-8 grid gap-4">
          <CodeBlock title="Install" language="bash" code={PY_INSTALL} />
          <CodeBlock title="First calls in Python" language="python" code={PY_QUICKSTART} maxHeight={640} />
        </div>
      </Section>

      <Callout
        icon="terminal"
        title="Ready-to-run terminal client on eigna-sdk"
        action={
          <a href="https://github.com/EignaLabs/eigna-cli" target="_blank" rel="noopener" className="btn btn-sm btn-quiet">
            <GitHubMark size={16} />
            <span className="cap">eigna-cli</span>
          </a>
        }
      >
        The <Link href="/cli" className="link-text">Eigna CLI</Link> is built directly on the Rust SDK. Use it for
        browser PKCE login, one-time key minting, local stdio MCP and ACP bridges, and the Rust agent harness.
      </Callout>

      <Callout
        icon="code"
        title="The source is open to read"
        action={
          <a href="https://github.com/EignaLabs/eigna-sdks" target="_blank" rel="noopener" className="btn btn-sm btn-quiet">
            <GitHubMark size={16} />
            <span className="cap">eigna-sdks</span>
          </a>
        }
      >
        Issues, releases and every generated client are in one repository. For the endpoints behind the methods, see the{" "}
        <Link href="/api-reference" className="link-text">REST API reference</Link>.
      </Callout>
    </>
  );
}
