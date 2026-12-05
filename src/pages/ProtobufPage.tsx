import { ArrowLeft, Check, Copy, Download, FileCode2, ShieldCheck } from "lucide-react";
import { useMemo, useState } from "react";
import { protoReference } from "@/lib/data";
import { normalizePathname } from "@/lib/routes";
import type { ProtoFileSpec } from "@/lib/types";
import { Badge, methodBadgeVariant } from "@/components/ui/badge";
import { CodeBlock } from "@/components/ui/code-block";

interface ProtobufPageProps {
  pathname: string;
  onNavigate: (href: string) => void;
}

const BUF_LOCAL_SNIPPET = `# Download the compiled FileDescriptorSet directly from docs.eigna.ai (zero SaaS registry required)
curl -fsSL https://docs.eigna.ai/contracts/eigna-v1.binpb -o eigna-v1.binpb
curl -fsSL https://docs.eigna.ai/contracts/manifest.json -o manifest.json

# Verify SHA-256 against manifest.json before generating code
shasum -a 256 eigna-v1.binpb

# Generate typed clients locally with buf using the verified image
buf generate eigna-v1.binpb --template buf.gen.yaml`;

const BUFFA_RUST_SNIPPET = `# Cargo.toml
[dependencies]
buffa = "0.9.2"

[build-dependencies]
buffa-build = "0.9.2"

# build.rs — compile verified eigna-v1.binpb with zero-copy MessageView support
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

function ShaPill({ sha256 }: { sha256: string }) {
  const [copied, setCopied] = useState(false);
  const copySha = async () => {
    try {
      await navigator.clipboard.writeText(sha256);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  };
  return (
    <button
      type="button"
      onClick={copySha}
      title={`Copy full SHA-256: ${sha256}`}
      className="inline-flex items-center gap-1 rounded-md border border-emerald-500/30 bg-emerald-500/8 px-2 py-0.5 font-mono text-[10.5px] text-emerald-700 transition-colors hover:border-emerald-500/50 dark:text-emerald-300 cursor-pointer"
    >
      {copied ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
      <span>sha256:{sha256.slice(0, 12)}</span>
    </button>
  );
}

function ProtoFileDetail({ file, onBack }: { file: ProtoFileSpec; onBack: () => void }) {
  return (
    <div className="space-y-7">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to all {protoReference.stats.protoFileCount} Protobuf contracts</span>
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <ShaPill sha256={file.sha256} />
          <a
            href={file.downloadUrl}
            download
            className="inline-flex items-center gap-1.5 rounded-lg border border-hairline-strong bg-surface px-3 py-1 text-xs font-medium text-ink hover:bg-surface-elevated"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Download {file.name}</span>
          </a>
        </div>
      </div>

      <header className="space-y-2 border-b border-hairline pb-5">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="accent">package {file.packageName}</Badge>
          <Badge variant="default">{file.services.length} services</Badge>
          <Badge variant="default">{file.messages.length} messages</Badge>
          <Badge variant="default">{file.enums.length} enums</Badge>
          <Badge variant="default">{file.lineCount} lines</Badge>
        </div>
        <h1 className="font-mono text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
          {file.file}
        </h1>
        {file.leadingComment ? (
          <p className="max-w-3xl text-sm leading-relaxed text-ink-secondary">{file.leadingComment}</p>
        ) : null}
      </header>

      {file.services.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-ink">Services &amp; RPC Bindings</h2>
          <div className="space-y-3">
            {file.services.map((svc) => (
              <div key={svc.name} className="overflow-hidden rounded-2xl border border-hairline bg-surface">
                <div className="border-b border-hairline px-4 py-3">
                  <div className="font-mono text-sm font-semibold text-ink">service {svc.name}</div>
                  {svc.doc ? <p className="mt-0.5 text-xs text-ink-secondary">{svc.doc}</p> : null}
                </div>
                <div className="divide-y divide-hairline">
                  {svc.rpcs.map((rpc) => (
                    <div key={rpc.name} className="flex flex-col gap-1.5 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-ink">{rpc.name}</span>
                          <span className="font-mono text-[11px] text-ink-muted">
                            ({rpc.requestType}) → ({rpc.responseType})
                          </span>
                        </div>
                        {rpc.doc ? <p className="mt-0.5 text-xs text-ink-secondary">{rpc.doc}</p> : null}
                      </div>
                      {rpc.httpMethod && rpc.httpPath ? (
                        <div className="flex shrink-0 items-center gap-1.5">
                          <Badge variant={methodBadgeVariant(rpc.httpMethod)}>{rpc.httpMethod}</Badge>
                          <code className="font-mono text-[11.5px] text-ink">{rpc.httpPath}</code>
                        </div>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {file.messages.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-ink">Messages ({file.messages.length})</h2>
          <div className="space-y-3">
            {file.messages.map((msg) => (
              <div
                key={msg.name}
                id={`msg-${msg.name}`}
                className="scroll-mt-20 overflow-hidden rounded-2xl border border-hairline bg-surface"
              >
                <div className="border-b border-hairline px-4 py-3">
                  <div className="font-mono text-sm font-semibold text-ink">{msg.name}</div>
                  {msg.doc ? <p className="mt-0.5 text-xs text-ink-secondary">{msg.doc}</p> : null}
                </div>
                {msg.fields.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[500px] border-collapse text-left text-xs">
                      <thead className="border-b border-hairline bg-surface-subtle text-[10.5px] uppercase tracking-wider text-ink-muted">
                        <tr>
                          <th className="px-4 py-2 font-semibold">#</th>
                          <th className="px-4 py-2 font-semibold">Field</th>
                          <th className="px-4 py-2 font-semibold">Type</th>
                          <th className="px-4 py-2 font-semibold">JSON Name</th>
                          <th className="px-4 py-2 font-semibold">Description</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-hairline text-ink-secondary">
                        {msg.fields.map((f) => (
                          <tr key={`${msg.name}-${f.number}`}>
                            <td className="px-4 py-2 font-mono text-ink-muted">{f.number}</td>
                            <td className="px-4 py-2 font-mono font-medium text-ink">{f.name}</td>
                            <td className="px-4 py-2 font-mono text-ice-700 dark:text-ice-300">
                              {f.modifier !== "singular" && f.modifier !== "map" ? `${f.modifier} ` : ""}
                              {f.type}
                            </td>
                            <td className="px-4 py-2 font-mono text-ink-muted">{f.jsonName}</td>
                            <td className="px-4 py-2">{f.doc}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : null}
                {msg.oneofs.map((oo) => (
                  <div key={oo.name} className="border-t border-hairline bg-surface-subtle/40 px-4 py-3">
                    <div className="font-mono text-xs font-semibold text-ink">oneof {oo.name}</div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {oo.fields.map((f) => (
                        <code
                          key={f.number}
                          className="rounded border border-hairline bg-surface px-2 py-0.5 font-mono text-[11px] text-ink"
                        >
                          {f.type} {f.name} = {f.number}
                        </code>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            ))}
          </div>
        </section>
      ) : null}

      {file.enums.length > 0 ? (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold tracking-tight text-ink">Enums ({file.enums.length})</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {file.enums.map((en) => (
              <div key={en.name} className="rounded-2xl border border-hairline bg-surface p-4">
                <div className="font-mono text-sm font-semibold text-ink">{en.name}</div>
                {en.doc ? <p className="mt-0.5 text-xs text-ink-secondary">{en.doc}</p> : null}
                <ul className="mt-3 space-y-1">
                  {en.values.map((v) => (
                    <li key={v.name} className="flex items-center justify-between gap-2 font-mono text-xs">
                      <span className="text-ink">{v.name}</span>
                      <span className="text-ink-muted">= {v.number}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight text-ink">Canonical Proto3 Source</h2>
        <CodeBlock title={file.file} language="protobuf" code={file.source} maxHeightClass="max-h-[620px]" />
      </section>
    </div>
  );
}

export function ProtobufPage({ pathname, onNavigate }: ProtobufPageProps) {
  const path = normalizePathname(pathname);
  const fileMatch = path.match(/^\/protobuf\/([a-z0-9-]+)$/);
  const focusedId = fileMatch?.[1] ?? null;

  const focusedFile = useMemo(
    () => (focusedId ? protoReference.files.find((f) => f.id === focusedId) ?? null : null),
    [focusedId],
  );

  if (focusedFile) {
    return <ProtoFileDetail file={focusedFile} onBack={() => onNavigate("/protobuf")} />;
  }

  return (
    <div className="space-y-8">
      <header className="space-y-3 border-b border-hairline pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="emerald">{protoReference.protoSchemaVersion}</Badge>
          <Badge variant="default">{protoReference.stats.protoFileCount} .proto Files</Badge>
          <Badge variant="default">{protoReference.stats.messageCount} Messages</Badge>
          <Badge variant="default">{protoReference.stats.serviceCount} Services</Badge>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Protobuf Contracts &amp; Wire Guide
        </h1>
        <p className="max-w-3xl text-sm leading-relaxed text-ink-secondary">
          Every Eigna REST operation, WebSocket envelope, and SDK type compiles from one canonical{" "}
          <code className="font-mono text-ink">proto3</code> schema set (<code className="font-mono text-ink">eigna.v1</code>).
          Download the individual <code className="font-mono text-ink">.proto</code> sources or the precompiled{" "}
          <code className="font-mono text-ink">eigna-v1.binpb</code> FileDescriptorSet directly from{" "}
          <code className="font-mono text-ink">docs.eigna.ai/contracts/</code> with verified SHA-256 digests.
        </p>
      </header>

      {/* Local codegen guide */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-ink">
          Local Client Generation (<code className="font-mono text-lg">buf</code> &amp; Rust <code className="font-mono text-lg">buffa 0.9.2</code>)
        </h2>
        <p className="text-xs leading-relaxed text-ink-secondary">
          Generate strongly typed clients directly from the verified <code className="font-mono text-ink">eigna-v1.binpb</code>{" "}
          descriptor image with zero external schema registry dependency.
        </p>
        <CodeBlock
          tabs={[
            { id: "buf", label: "buf CLI (Local Image)", language: "bash", code: BUF_LOCAL_SNIPPET },
            { id: "buffa", label: "Rust buffa 0.9.2", language: "rust", code: BUFFA_RUST_SNIPPET },
          ]}
        />
      </section>

      {/* Interactive .proto file explorer cards */}
      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-ink">
          Browse Canonical <code className="font-mono text-lg">.proto</code> Files ({protoReference.stats.protoFileCount})
        </h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {protoReference.files.map((file) => (
            <button
              key={file.id}
              type="button"
              onClick={() => onNavigate(`/protobuf/${file.id}`)}
              className="group flex flex-col justify-between gap-3 rounded-2xl border border-hairline bg-surface p-4 text-left transition-colors hover:border-hairline-strong cursor-pointer"
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 font-mono text-sm font-semibold text-ink">
                    <FileCode2 className="h-4 w-4 text-ice-500" />
                    {file.name}
                  </span>
                  <span className="font-mono text-[11px] text-ink-muted">{formatBytes(file.bytes)}</span>
                </div>
                {file.leadingComment ? (
                  <p className="line-clamp-2 text-xs leading-relaxed text-ink-secondary">{file.leadingComment}</p>
                ) : null}
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="default">{file.services.length} svc</Badge>
                <Badge variant="default">{file.messages.length} msg</Badge>
                <Badge variant="default">{file.enums.length} enum</Badge>
                <span className="ml-auto font-mono text-[10.5px] text-emerald-600 dark:text-emerald-400">
                  sha256:{file.sha256.slice(0, 8)}
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Complete verified download table */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            Verified Static Downloads ({protoReference.downloads.length} Artifacts)
          </h2>
          <Badge variant="emerald">
            <ShieldCheck className="h-3 w-3" />
            SHA-256 Verified against manifest.json
          </Badge>
        </div>

        <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Artifact</th>
                <th className="px-4 py-3 font-semibold">Format</th>
                <th className="px-4 py-3 font-semibold">Size</th>
                <th className="px-4 py-3 font-semibold">SHA-256 Digest</th>
                <th className="px-4 py-3 font-semibold text-right">Download</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-ink-secondary">
              {protoReference.downloads.map((art) => (
                <tr key={art.path}>
                  <td className="px-4 py-2.5 font-mono font-medium text-ink">{art.path}</td>
                  <td className="px-4 py-2.5 font-mono text-[11px]">{art.format}</td>
                  <td className="px-4 py-2.5 font-mono text-[11px] whitespace-nowrap">{formatBytes(art.bytes)}</td>
                  <td className="px-4 py-2.5">
                    <ShaPill sha256={art.sha256} />
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <a
                      href={art.downloadUrl}
                      download
                      className="inline-flex items-center gap-1 rounded-md border border-hairline bg-surface-subtle px-2 py-1 text-[11px] font-medium text-ink hover:border-hairline-strong"
                    >
                      <Download className="h-3 w-3" />
                      <span>Download</span>
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
