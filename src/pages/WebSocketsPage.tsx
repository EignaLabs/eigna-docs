import { Block, DownloadLink, PageHead, Points, Section, Term } from "@/components/docs/blocks";
import { Address, ReferencePage, ReferenceRow } from "@/components/reference/Reference";
import { SchemaTree } from "@/components/reference/SchemaTree";
import { CodeBlock } from "@/components/ui/code-block";
import { realtimeReference } from "@/lib/data/realtime";
import type { RealtimeChannel } from "@/lib/types";

const WS_CONNECT_TS = `import { EignaClient } from "@eigna/sdk";

// Authenticate with your organization API key over TLS 1.3
const client = new EignaClient({
  baseUrl: "https://api.eigna.ai",
  apiKey: process.env.EIGNA_API_KEY,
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
)

# Inspect canonical realtime endpoint and connect with your WebSocket client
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

const directionOf = (channel: RealtimeChannel) => (channel.direction === "publish" ? "Send" : "Receive");

export function WebSocketsPage({ pathname }: { pathname: string }) {
  const id = pathname.match(/^\/websockets\/([a-z0-9-]+)$/)?.[1];
  const channel = id ? realtimeReference.channels.find((c) => c.id === id) : undefined;
  return channel ? <ChannelPage key={channel.id} channel={channel} /> : <RealtimePage />;
}

function ChannelPage({ channel }: { channel: RealtimeChannel }) {
  return (
    <ReferencePage
      title={channel.eventType}
      address={<Address method={directionOf(channel)} path={channel.channel} full={channel.channel} />}
      lead={<p>{channel.summary}.</p>}
      facts={[
        ["Message", channel.protoMessage],
        ["Group", channel.group === "Session Control" ? "Session control" : "Organization events"],
        ["Connection", realtimeReference.transport.url],
      ]}
      aside={
        <>
          <CodeBlock
            title={`Example for ${channel.eventType}`}
            languages
            maxHeight={420}
            tabs={[
              { id: "typescript", label: "TypeScript", language: "ts", code: channel.snippets.typescript },
              { id: "python", label: "Python", language: "python", code: channel.snippets.python },
              { id: "rust", label: "Rust", language: "rust", code: channel.snippets.rust },
            ]}
          />
          <CodeBlock title="A frame as proto3 JSON" language="json" code={JSON.stringify(channel.exampleFrame, null, 2)} maxHeight={340} />
        </>
      }
    >
      <Section id="payload" title="Payload">
        <Block className="mt-5 border-t border-line">
          <SchemaTree schema={channel.schema} schemas={realtimeReference.schemas} />
        </Block>
      </Section>
    </ReferencePage>
  );
}

function RealtimePage() {
  const t = realtimeReference.transport;
  return (
    <>
      <PageHead
        title="WebSockets and realtime events"
        facts={[
          ["Address", t.url],
          ["Heartbeat", `Every ${t.heartbeatIntervalSeconds} s, idle after ${t.idleTimeoutSeconds} s`],
          ["Largest control frame", `${t.maxFrameBytes} bytes`],
          ["Encodings", "Binary Protobuf or proto3 JSON"],
        ]}
      >
        <p>Follow inference, tokens and model loading of your organization as they happen, over one connection.</p>
      </PageHead>

      <Section id="connect" title="Connect and stay connected">
        <Points
          columns={3}
          items={[
            { icon: "key", title: "Authenticate", body: <>Send <Term>Authorization: Bearer EIGNA_API_KEY</Term> with the upgrade request, over TLS 1.3.</> },
            { icon: "stream", title: "Keep the order", body: <>Every <Term>EventEnvelope</Term> has a <Term>sequence</Term> that only grows within one gateway process. After a reconnect, drop frames at or below the last one you saw.</> },
            { icon: "live", title: "Watch the heartbeat", body: <><Term>session.heartbeat</Term> arrives every {t.heartbeatIntervalSeconds} seconds. If nothing comes for {t.idleTimeoutSeconds} seconds, reconnect with growing, slightly random pauses.</> },
          ]}
        />
        <CodeBlock
          title="Connect to /v1/ws"
          languages
          tabs={[
            { id: "typescript", label: "TypeScript", language: "ts", code: WS_CONNECT_TS },
            { id: "python", label: "Python", language: "python", code: WS_CONNECT_PY },
            { id: "rust", label: "Rust", language: "rust", code: WS_CONNECT_RUST },
          ]}
        />
      </Section>

      {(
        [
          ["organization-events", "Organization events", "Organization Events"],
          ["session-control", "Session control", "Session Control"],
        ] as const
      ).map(([id, title, group]) => (
        <Section key={id} id={id} title={title}>
          <ul className="m-0 mt-7 list-none border-b border-line p-0" data-reveal="rows">
            {realtimeReference.channels
              .filter((c) => c.group === group)
              .map((c) => (
                <ReferenceRow key={c.id} href={`/websockets/${c.id}`} method={directionOf(c)} name={c.eventType} text={c.summary} />
              ))}
          </ul>
        </Section>
      ))}

      <Section id="envelope" title="The envelope" lead={<p>Every event arrives inside <Term>{realtimeReference.envelope.protoMessage}</Term>.</p>}>
        <Block className="border-t border-line">
          <SchemaTree schema={realtimeReference.envelope.schema} schemas={realtimeReference.schemas} />
        </Block>
      </Section>

      <Section id="files" title="Take the contract with you">
        <Block className="mt-6 flex flex-wrap gap-2.5">
          <DownloadLink href="/contracts/eigna-realtime.asyncapi.json">AsyncAPI 3.0 file</DownloadLink>
          <DownloadLink href="/contracts/proto/eigna/v1/realtime.proto">realtime.proto</DownloadLink>
        </Block>
      </Section>
    </>
  );
}
