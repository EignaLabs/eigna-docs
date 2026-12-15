import { Block, DownloadLink, PageHead, Section, Table, Term } from "@/components/docs/blocks";
import { ReferenceRow } from "@/components/reference/Reference";
import { CodeBlock } from "@/components/ui/code-block";
import { CopyGlyph } from "@/components/ui/CopyButton";
import { Method } from "@/components/ui/Method";
import { useCopy } from "@/lib/clipboard";
import { protoReference } from "@/lib/data/proto";
import type { ProtoFileSpec } from "@/lib/types";

const BUF_LOCAL_SNIPPET = `# Download the compiled FileDescriptorSet directly from docs.eigna.ai
curl -fsSL https://docs.eigna.ai/contracts/eigna-v1.binpb -o eigna-v1.binpb
curl -fsSL https://docs.eigna.ai/contracts/manifest.json -o manifest.json

# Verify SHA-256 against manifest.json before generating code
shasum -a 256 eigna-v1.binpb

# Generate typed clients locally with buf using the verified image
buf generate eigna-v1.binpb --template buf.gen.yaml`;

const BUFFA_RUST_SNIPPET = `# Cargo.toml
[dependencies]
buffa = "0.9"

[build-dependencies]
buffa-build = "0.9"

# build.rs: compile verified eigna-v1.binpb with zero-copy MessageView support
fn main() -> Result<(), Box<dyn std::error::Error>> {
    buffa_build::Config::new()
        .file_descriptor_set_path("contracts/eigna-v1.binpb")
        .generate_views(true)
        .compile()?;
    Ok(())
}`;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  return `${(bytes / 1024).toFixed(1)} KB`;
}

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

/** A SHA-256 digest: its first characters, the whole of it on the clipboard. */
function Digest({ sha256 }: { sha256: string }) {
  const { copied, copy } = useCopy();
  return (
    <button
      type="button"
      onClick={() => copy(sha256)}
      title={sha256}
      aria-label={`Copy the SHA-256 digest ${sha256}`}
      className="relative inline-flex items-center gap-2 border-0 bg-transparent p-0 text-[14px] tabular-nums text-soft transition-colors duration-200 after:absolute after:-inset-x-2 after:-inset-y-3 hover:text-ink"
    >
      <span className="cap">{sha256.slice(0, 12)}</span>
      <CopyGlyph copied={copied} size={15} />
    </button>
  );
}

export function ProtobufPage({ pathname }: { pathname: string }) {
  const id = pathname.match(/^\/protobuf\/([a-z0-9-]+)$/)?.[1];
  const file = id ? protoReference.files.find((f) => f.id === id) : undefined;
  return file ? <ProtoFilePage key={file.id} file={file} /> : <ContractsPage />;
}

function ProtoFilePage({ file }: { file: ProtoFileSpec }) {
  return (
    <>
      <PageHead
        title={file.name}
        facts={[
          ["Package", file.packageName],
          ["Holds", [file.services.length ? count(file.services.length, "service") : "", count(file.messages.length, "message"), file.enums.length ? count(file.enums.length, "enum") : ""].filter(Boolean).join(", ")],
          ["Size", `${formatBytes(file.bytes)}, ${file.lineCount} lines`],
          ["SHA-256", <Digest key="d" sha256={file.sha256} />],
        ]}
      >
        <p>{file.leadingComment || `One of the ${protoReference.stats.protoFileCount} files behind every request, event and SDK type.`}</p>
      </PageHead>
      <div className="mt-8">
        <DownloadLink href={file.downloadUrl}>{file.name}</DownloadLink>
      </div>

      {file.services.map((service) => (
        <Section key={service.name} id={`service-${service.name}`} title={service.name} lead={service.doc || undefined}>
          <Table
            widths="26% 38% auto"
            columns={["Call", "Takes and returns", "Route"]}
            rows={service.rpcs.map((rpc) => [
              <span key="n">
                {rpc.name}
                {rpc.doc ? <span className="mt-1 block text-[14px] font-[350] text-soft">{rpc.doc}</span> : null}
              </span>,
              <span key="t" className="[overflow-wrap:anywhere]">{rpc.requestType}, then {rpc.responseType}</span>,
              rpc.httpMethod && rpc.httpPath ? (
                <span key="r" className="inline-flex flex-wrap items-baseline gap-x-2.5 [overflow-wrap:anywhere]">
                  <Method name={rpc.httpMethod} />
                  <span className="text-ink">{rpc.httpPath}</span>
                </span>
              ) : (
                "Protobuf only"
              ),
            ])}
          />
        </Section>
      ))}

      {file.messages.length > 0 ? (
        <Section id="messages" title="Messages">
          {file.messages.map((message) => (
            <div key={message.name} id={`msg-${message.name}`} className="mt-12 first-of-type:mt-9" data-reveal="">
              <h3 className="t-h3 [overflow-wrap:anywhere]">{message.name}</h3>
              {message.doc ? <p className="t-small mt-1.5 max-w-[46em]">{message.doc}</p> : null}
              {message.fields.length > 0 ? (
                <Table
                  className="mt-5"
                  widths="28% 26% 10% auto"
                  columns={["Field", "Type", "Number", "What it is"]}
                  rows={message.fields.map((f) => [
                    <span key="n" className="[overflow-wrap:anywhere]">{f.name}</span>,
                    <span key="t" className="text-ice [overflow-wrap:anywhere]">{f.modifier !== "singular" && f.modifier !== "map" ? `${f.modifier} ` : ""}{f.type}</span>,
                    <span key="i" className="tabular-nums">{f.number}</span>,
                    f.doc || (f.jsonName !== f.name ? `${f.jsonName} in JSON` : "As named"),
                  ])}
                />
              ) : null}
              {message.oneofs.map((one) => (
                <div key={one.name} className="mt-5">
                  <p className="text-[14.5px] text-soft">One of these, in <Term>{one.name}</Term></p>
                  <p className="mt-2.5 flex flex-wrap gap-2 text-[14.5px]">
                    {one.fields.map((f) => (
                      <Term key={f.number}>{f.type} {f.name} = {f.number}</Term>
                    ))}
                  </p>
                </div>
              ))}
            </div>
          ))}
        </Section>
      ) : null}

      {file.enums.length > 0 ? (
        <Section id="enums" title="Enums">
          <div className="mt-9 grid gap-x-10 gap-y-12 sm:grid-cols-2">
            {file.enums.map((en) => (
              <div key={en.name} data-reveal="">
                <h3 className="t-h3 [overflow-wrap:anywhere]">{en.name}</h3>
                {en.doc ? <p className="t-small mt-1.5">{en.doc}</p> : null}
                <ul className="m-0 mt-4 list-none p-0 text-[14.5px]">
                  {en.values.map((v) => (
                    <li key={v.name} className="flex items-baseline justify-between gap-4 border-t border-line py-2.5">
                      <span className="min-w-0 [overflow-wrap:anywhere] text-ink">{v.name}</span>
                      <span className="tabular-nums text-faint">{v.number}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </Section>
      ) : null}

      <Section id="source" title="Source">
        <Block>
          <CodeBlock title={file.file} language="protobuf" code={file.source} maxHeight={680} />
        </Block>
      </Section>
    </>
  );
}

const FORMATS: Record<string, string> = {
  "sha256-manifest": "Digests of every file",
  "openapi-3.1": "OpenAPI 3.1",
  "eigna-realtime-contract-v1": "Realtime contract",
  "asyncapi-3.0": "AsyncAPI 3.0",
  "protobuf-file-descriptor-set": "Compiled descriptor",
  proto3: "proto3",
};

function ContractsPage() {
  const stats = protoReference.stats;
  return (
    <>
      <PageHead
        title="Protobuf contracts"
        facts={[
          ["Schema", protoReference.protoSchemaVersion],
          ["Files", String(stats.protoFileCount)],
          ["Messages", String(stats.messageCount)],
          ["Services", String(stats.serviceCount)],
        ]}
      >
        <p>
          Every REST call, realtime event and SDK type comes from one set of proto3 files. Download them, check their digests and
          generate your own client.
        </p>
      </PageHead>

      <Section
        id="generate"
        title="Generate a client"
        lead={<p>Everything you need is in the compiled descriptor <Term>eigna-v1.binpb</Term>. No schema registry is involved.</p>}
      >
        <Block>
          <CodeBlock
            title="Generate a client"
            tabs={[
              { id: "buf", label: "With buf", language: "bash", code: BUF_LOCAL_SNIPPET },
              { id: "buffa", label: "With buffa in Rust", language: "rust", code: BUFFA_RUST_SNIPPET },
            ]}
          />
        </Block>
      </Section>

      <Section id="files" title="Read the files">
        <ul className="m-0 mt-7 list-none border-b border-line p-0" data-reveal="rows">
          {protoReference.files.map((f) => (
            <ReferenceRow
              key={f.id}
              href={`/protobuf/${f.id}`}
              name={f.name}
              text={[f.services.length ? count(f.services.length, "service") : "", count(f.messages.length, "message"), f.enums.length ? count(f.enums.length, "enum") : ""].filter(Boolean).join(", ")}
            />
          ))}
        </ul>
      </Section>

      <Section id="downloads" title="Download everything" lead={<p>Compare the SHA-256 digest of a download with <Term>manifest.json</Term> before you build on it.</p>}>
        <Table
          widths="35% 19% 11% 21% auto"
          columns={["File", "Format", "Size", "SHA-256", "Download"]}
          rows={protoReference.downloads.map((art) => [
            <span key="f" className="[overflow-wrap:anywhere]">{art.path.replace("proto/eigna/v1/", "")}</span>,
            FORMATS[art.format] ?? art.format,
            <span key="s" className="whitespace-nowrap">{formatBytes(art.bytes)}</span>,
            <Digest key="d" sha256={art.sha256} />,
            <a key="a" href={art.downloadUrl} download className="link-text">Download</a>,
          ])}
        />
      </Section>
    </>
  );
}
