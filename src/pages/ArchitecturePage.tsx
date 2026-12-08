import { ArrowRight, Filter, KeyRound, ShieldCheck, Terminal } from "lucide-react";
import { protoReference, realtimeReference, restReference } from "@/lib/data";
import { normalizePathname } from "@/lib/routes";
import { FigureArchitecture } from "@/components/figures/FigureArchitecture";
import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "@/components/ui/code-block";

interface ArchitecturePageProps {
  pathname: string;
  onNavigate: (href: string) => void;
}

const ACP_SEQUENCE = `Eigna Bots (Trusted Client)                   Bot / External Harness (ACP Agent)
        │                                                       │
        │ ─── 1. initialize (client caps & protocol ver) ─────▶ │
        │ ◀── 2. initialize result (agent caps & auth modes) ── │
        │                                                       │
        │ ─── 3. session/new (cwd, scoped #plugins) ──────────▶ │
        │ ◀── 4. session/new result (sessionId) ─────────────── │
        │                                                       │
        │ ─── 5. session/prompt (inspected/masked context) ───▶ │
        │ ◀── 6. session/update (streaming thoughts/diffs) ──── │
        │ ◀── 7. session/request_permission (tool/exec gate) ── │
        │ ─── 8. permission decision (allow / deny) ──────────▶ │
        │ ◀── 9. session/prompt result (stopReason) ─────────── │`;

const ACP_INITIALIZE_JSON = `{
  "jsonrpc": "2.0",
  "id": 1,
  "method": "initialize",
  "params": {
    "protocolVersion": 1,
    "clientInfo": {
      "name": "eigna-bots",
      "version": "1.0.0"
    },
    "clientCapabilities": {
      "fs": {
        "readTextFile": true,
        "writeTextFile": true
      },
      "terminal": true
    }
  }
}`;

const ACP_SESSION_NEW_JSON = `{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "session/new",
  "params": {
    "cwd": "/workspace/acme-payments",
    "mcpServers": [
      {
        "name": "issue-tracker",
        "uri": "eigna://plugin/issue-tracker"
      }
    ]
  }
}`;

const MCP_TOOLS_CALL_JSON = `{
  "jsonrpc": "2.0",
  "id": 14,
  "method": "tools/call",
  "params": {
    "name": "list_open_tickets",
    "arguments": {
      "project": "ACME-CORE",
      "limit": 20
    }
  }
}`;

export function ArchitecturePage({ pathname, onNavigate }: ArchitecturePageProps) {
  const path = normalizePathname(pathname);

  if (path === "/architecture/overview") {
    return (
      <div className="space-y-8">
        <header className="space-y-3 border-b border-hairline pb-6">
          <Badge variant="accent">Architecture</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            System Architecture Overview
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
            Eigna is engineered around strict separation of authority. Rather than collapsing model calls,
            agent execution, and third-party tools into one shared trust domain, <strong className="font-semibold text-ink">Eigna Bots</strong> operates
            as a client-side commutator across three physically distinct protocol rails.
          </p>
        </header>

        <FigureArchitecture />

        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            1. The <code className="font-mono text-lg">eigna://</code> Post-Quantum Model Conduit
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            When you converse with your organization&rsquo;s private model or invoke a specialized domain pack
            (coding, legal, business, finance, media, 3D, medicine, sport, security, or verified restricted
            domains), traffic travels directly over the <code className="font-mono text-ink">eigna://</code> protocol
            to the sealed <strong className="text-ink">Eigna Model Engine</strong>.
          </p>
          <ul className="space-y-2.5 text-sm leading-relaxed text-ink-secondary">
            <li className="rounded-xl border border-hairline bg-surface p-3.5">
              <strong className="text-ink">Canonical Resource Addressing:</strong> Every endpoint uses a strict
              lowercase URI (<code className="font-mono text-xs text-ink">eigna://org/&lt;org_id&gt;/model/&lt;slug&gt;</code>,{" "}
              <code className="font-mono text-xs text-ink">eigna://base/&lt;slug&gt;</code>,{" "}
              <code className="font-mono text-xs text-ink">eigna://bot/&lt;bot_id&gt;</code>,{" "}
              <code className="font-mono text-xs text-ink">eigna://vault/&lt;vault_id&gt;</code>,{" "}
              <code className="font-mono text-xs text-ink">eigna://plugin/&lt;plugin_id&gt;</code>).
            </li>
            <li className="rounded-xl border border-hairline bg-surface p-3.5">
              <strong className="text-ink">End-to-End Payload Protection:</strong> Text prompts, structured attachments,
              images, and audio buffers can be sealed inside <code className="font-mono text-xs text-ink">eigna-envelope-v1</code>{" "}
              envelopes using <code className="font-mono text-xs text-ink">X25519 + ML-KEM-1024</code> hybrid encapsulation
              and <code className="font-mono text-xs text-ink">Ed25519 + ML-DSA-87</code> composite signatures.
            </li>
            <li className="rounded-xl border border-hairline bg-surface p-3.5">
              <strong className="text-ink">Sealed Execution Surface:</strong> Prompts are authenticated, processed inside
              your organization&rsquo;s authorized model scope, and returned without leaking tenant context across organizations.
            </li>
          </ul>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            2. ACP (Agent Client Protocol) Session Rail
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Autonomous <strong className="text-ink">Bots</strong> and external coding harnesses never receive ambient
            host privileges. <strong className="text-ink">Eigna Bots</strong> connects to them as the trusted{" "}
            <strong className="text-ink">ACP Client Authority</strong>, governing lifecycle (<code className="font-mono text-xs text-ink">initialize</code>,{" "}
            <code className="font-mono text-xs text-ink">session/new</code>, <code className="font-mono text-xs text-ink">session/update</code>,{" "}
            <code className="font-mono text-xs text-ink">session/prompt</code>), explicit permission gates, and automatic
            Privacy Firewall interposition whenever an external harness is targeted.
          </p>
          <button
            type="button"
            onClick={() => onNavigate("/architecture/acp")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ice-700 hover:underline dark:text-ice-300 cursor-pointer"
          >
            Read the full ACP Client Authority specification
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            3. MCP Side-Port for External <code className="font-mono text-lg">#plugins</code>
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Third-party enterprise systems (issue trackers, calendars, repositories, ticketing desks, or internal APIs)
            attach as <code className="font-mono text-xs text-ink">#plugins</code> on an isolated Model Context Protocol (MCP)
            side-port with zero access to <code className="font-mono text-xs text-ink">eigna_pq1_...</code> private keys,
            local Passkey sessions, or zero-knowledge vault decryption material.
          </p>
          <button
            type="button"
            onClick={() => onNavigate("/architecture/plugins-mcp")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ice-700 hover:underline dark:text-ice-300 cursor-pointer"
          >
            Read External Plugins via MCP
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Boundary Isolation Matrix</h2>
          <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Capability</th>
                  <th className="px-4 py-3 font-semibold">eigna:// Model Rail</th>
                  <th className="px-4 py-3 font-semibold">ACP Harness Rail</th>
                  <th className="px-4 py-3 font-semibold">MCP #plugin Side-Port</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Receives unmasked private prompts</td>
                  <td className="px-4 py-3">Yes (PQ-encrypted)</td>
                  <td className="px-4 py-3">Only Bots inside eigna://; external harnesses receive masked text</td>
                  <td className="px-4 py-3">Scoped tool arguments only</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Sees eigna_pq1_... private key</td>
                  <td className="px-4 py-3">Never (client-held only)</td>
                  <td className="px-4 py-3">Never</td>
                  <td className="px-4 py-3">Never</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Sees raw vault plaintext</td>
                  <td className="px-4 py-3">Never (client decrypts locally)</td>
                  <td className="px-4 py-3">Never without explicit local unlock</td>
                  <td className="px-4 py-3">Never</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Can execute host commands directly</td>
                  <td className="px-4 py-3">No</td>
                  <td className="px-4 py-3">Only after Eigna Bots permission approval</td>
                  <td className="px-4 py-3">No</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Replay-safe PoP verified</td>
                  <td className="px-4 py-3">Yes (X-Eigna-PQ-Auth)</td>
                  <td className="px-4 py-3">Session-bound by client authority</td>
                  <td className="px-4 py-3">Scoped per plugin token</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  if (path === "/architecture/acp") {
    return (
      <div className="space-y-8">
        <header className="space-y-3 border-b border-hairline pb-6">
          <Badge variant="sky">Agent Client Protocol</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            ACP Client Authority
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
            <strong className="font-semibold text-ink">Eigna Bots</strong> uses the Agent Client Protocol (ACP)
            over JSON-RPC 2.0 as the uniform boundary between the trusted client workspace and any autonomous{" "}
            <strong className="font-semibold text-ink">Bot</strong> or external coding harness. Agents propose actions;
            the client validates policy, enforces the Privacy Firewall, renders live progress, and approves or denies every privileged step.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Session Lifecycle</h2>
          <CodeBlock title="ACP JSON-RPC 2.0 Session Flow" language="text" code={ACP_SEQUENCE} />
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Core ACP Methods</h2>
          <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Method</th>
                  <th className="px-4 py-3 font-semibold">Direction</th>
                  <th className="px-4 py-3 font-semibold">Purpose</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                {[
                  ["initialize", "Client to Agent", "Negotiates ACP protocol version, filesystem and terminal capabilities, and supported authentication modes."],
                  ["session/new", "Client to Agent", "Opens a fresh isolated session bound to an explicit working directory (cwd) and an allowlisted list of MCP #plugins."],
                  ["session/prompt", "Client to Agent", "Delivers the user turn (text, structured blocks, or masked context when targeting an external harness)."],
                  ["session/update", "Agent to Client", "Streams structured agent output, tool call state transitions, plan updates, and file diffs to the Eigna Bots UI."],
                  ["session/request_permission", "Agent to Client", "Pauses execution and asks Eigna Bots to approve or refuse a sensitive write, command, or external action."],
                  ["session/cancel", "Client to Agent", "Immediately aborts an in-flight turn and tears down active subprocesses cleanly."],
                ].map(([method, dir, desc]) => (
                  <tr key={method}>
                    <td className="px-4 py-3 font-mono font-medium text-ink">{method}</td>
                    <td className="px-4 py-3 whitespace-nowrap">{dir}</td>
                    <td className="px-4 py-3">{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Initializing a Scoped ACP Session</h2>
          <CodeBlock
            tabs={[
              { id: "init", label: "initialize", language: "json", code: ACP_INITIALIZE_JSON },
              { id: "new", label: "session/new", language: "json", code: ACP_SESSION_NEW_JSON },
            ]}
          />
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Permission Prompts &amp; Fail-Closed Execution</h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              ["1. Workspace Containment Check", "Requested file paths are canonicalized and verified against the session cwd. Path traversal outside the active workspace fails closed."],
              ["2. Forbidden-Action Policy", "Operations prohibited by organization policy (credential exfiltration, unapproved shell sinks, or restricted directories) are blocked automatically."],
              ["3. Interactive Approval", "Approved categories present an inspectable diff or command summary in Eigna Bots with single-use allow, session allow, or deny options."],
              ["4. Local Audit Record", "Every granted or denied permission decision is logged locally with timestamp, session ID, and target scope."],
            ].map(([title, body]) => (
              <div key={title} className="rounded-xl border border-hairline bg-surface p-4">
                <h3 className="text-sm font-semibold text-ink">{title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{body}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (path === "/architecture/plugins-mcp") {
    return (
      <div className="space-y-8">
        <header className="space-y-3 border-b border-hairline pb-6">
          <Badge variant="default">MCP Side-Port</Badge>
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            External Plugins via MCP
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
            Eigna connects your workspace and <strong className="font-semibold text-ink">Bots</strong> to external
            enterprise tools through <strong className="font-semibold text-ink">plugins</strong> (<code className="font-mono text-sm text-ink">#plugins</code>)
            delivered over the Model Context Protocol (MCP) on an isolated side-port with zero vault key exposure.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Canonical Plugin Addressing</h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Each registered plugin uses a strict lowercase <code className="font-mono text-ink">eigna://plugin/&lt;plugin-slug&gt;</code> URI
            (for example <code className="font-mono text-xs text-ink">eigna://plugin/issue-tracker</code> or{" "}
            <code className="font-mono text-xs text-ink">eigna://plugin/enterprise-docs</code>). URI canonicalization rejects
            path traversal (<code className="font-mono text-xs text-ink">..</code>), uppercase ambiguity, query smuggling, and non-ASCII segments before dispatch.
          </p>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Isolation Guarantees</h2>
          <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
            <table className="w-full min-w-[520px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Security Property</th>
                  <th className="px-4 py-3 font-semibold">Guarantee</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Vault key exposure</td>
                  <td className="px-4 py-3">Zero. Plugins never see eigna_pq1_... private keys or WebAuthn Passkey sessions.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Raw vault record access</td>
                  <td className="px-4 py-3">Zero. Encrypted /v1/vault/records ciphertext cannot be read or decrypted by plugins.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Cross-workspace bleed</td>
                  <td className="px-4 py-3">Blocked. Each plugin session is bound to one organization and workspace scope.</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Unapproved tool calls</td>
                  <td className="px-4 py-3">Fail closed. Unknown tool names or out-of-scope parameters are rejected before dispatch.</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Declaring a Scoped Plugin Tool Call</h2>
          <CodeBlock title="POST https://api.eigna.ai/mcp" language="json" code={MCP_TOOLS_CALL_JSON} />
          <p className="text-xs leading-relaxed text-ink-secondary">
            See also the live generated{" "}
            <button
              type="button"
              onClick={() => onNavigate("/api-reference/op/call-mcp")}
              className="font-mono text-ice-700 hover:underline dark:text-ice-300 cursor-pointer"
            >
              POST /mcp
            </button>{" "}
            and{" "}
            <button
              type="button"
              onClick={() => onNavigate("/api-reference/op/list-plugins")}
              className="font-mono text-ice-700 hover:underline dark:text-ice-300 cursor-pointer"
            >
              GET /v1/plugins
            </button>{" "}
            contracts in the REST API reference.
          </p>
        </section>
      </div>
    );
  }

  // Default: Introduction (/)
  return (
    <div className="space-y-9">
      <header className="space-y-4 border-b border-hairline pb-7">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="emerald">eigna-v1 Post-Quantum</Badge>
          <Badge variant="default">{restReference.stats.operationCount} REST Operations</Badge>
          <Badge variant="default">{realtimeReference.stats.channelCount} Realtime Channels</Badge>
          <Badge variant="default">{protoReference.stats.protoFileCount} Protobuf Schemas</Badge>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          AI of your own, Bots of your own.
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
          Eigna delivers sovereign private models and autonomous <strong className="font-semibold text-ink">Bots</strong>{" "}
          built exclusively for your organization, operated through <strong className="font-semibold text-ink">Eigna Bots</strong>{" "}
          with end-to-end hybrid post-quantum encryption and client-held cryptographic custody.
        </p>
        <div className="flex flex-wrap gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => onNavigate("/getting-started")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-ink px-4 text-sm font-medium text-canvas transition-opacity hover:opacity-90 cursor-pointer"
          >
            <span>Getting Started</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/api-reference")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-hairline bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-hairline-strong cursor-pointer"
          >
            <span>Explore REST API</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/websockets")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-hairline bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-hairline-strong cursor-pointer"
          >
            <span>WebSockets (/v1/ws)</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/protobuf")}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-hairline bg-surface px-4 text-sm font-medium text-ink transition-colors hover:border-hairline-strong cursor-pointer"
          >
            <span>Protobuf Contracts</span>
          </button>
        </div>
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-ink">Platform &amp; Onboarding Guides</h2>
        <div className="grid gap-3.5 sm:grid-cols-2">
          {[
            {
              title: "Getting Started & Invites",
              desc: "Accept an organization invite, sign in with SSO on app.eigna.ai, install Eigna Bots Desktop and Mobile, switch workspaces, and start with the immutable Orchestrator Bot.",
              href: "/getting-started",
            },
            {
              title: "Specialist Models & Eigna Base",
              desc: "Always-on Eigna Base routes naturally across digital pathology, radiology, legal, coding, voice, and video specialists while preserving measurements verbatim.",
              href: "/architecture/specialist-models",
            },
            {
              title: "Cloud Bots & Encrypted Sync",
              desc: "One isolated Linux microVM per Cloud Bot with interactive browser, terminal, and /workspace, automatic cleanup on delete, and zero-knowledge Desktop/Mobile sync.",
              href: "/architecture/cloud-bots",
            },
            {
              title: "Safety Ablation & Flat-Bill Plans",
              desc: "Mandatory weight-space safety ablation (CBRN permanently ablated), Flat-Bill EUR plans at €0.00/token on Eigna models, and dedicated single-tenant GPUs.",
              href: "/architecture/plans",
            },
          ].map((item) => (
            <button
              key={item.href}
              type="button"
              onClick={() => onNavigate(item.href)}
              className="group flex flex-col items-start gap-1.5 rounded-2xl border border-hairline bg-surface p-5 text-left transition-colors hover:border-hairline-strong cursor-pointer"
            >
              <h3 className="flex items-center gap-1.5 text-[15px] font-semibold text-ink">
                <span>{item.title}</span>
                <ArrowRight className="h-3.5 w-3.5 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
              </h3>
              <p className="text-xs leading-relaxed text-ink-secondary">{item.desc}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <p className="text-sm leading-relaxed text-ink-secondary">
          From the outside, Eigna exposes three clean, auditable external boundaries: your private{" "}
          <code className="font-mono text-ink">eigna://</code> Model Engine,{" "}
          <strong className="text-ink">Eigna Bots</strong> as trusted ACP client authority, and isolated external{" "}
          <code className="font-mono text-ink">#plugins</code> over MCP. Click any mode below to inspect live wire traffic.
        </p>
        <FigureArchitecture />
      </section>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-ink">Core External Guarantees</h2>
        <div className="grid gap-3.5 sm:grid-cols-2">
          {[
            {
              icon: ShieldCheck,
              title: "Hybrid Post-Quantum Transport",
              desc: "Every eigna:// session and API call pairs classical and NIST-standardized post-quantum primitives (X25519 + ML-KEM-1024, Ed25519 + ML-DSA-87, HKDF-SHA-384, AES-256-GCM).",
              href: "/security/post-quantum",
            },
            {
              icon: KeyRound,
              title: "Zero-Knowledge Client Vaults",
              desc: "Self-custody encryption keeps private keys on client devices behind mandatory WebAuthn Passkey verification. Remote storage holds sealed ciphertext plates only.",
              href: "/security/zero-knowledge-vault",
            },
            {
              icon: Filter,
              title: "External Harness Privacy Firewall",
              desc: "Outbound prompts leaving for external harnesses pass through deterministic [EIGNA_..._N] redaction masks and fail-closed forbidden-action blocking.",
              href: "/security/privacy-firewall",
            },
            {
              icon: Terminal,
              title: "Protobuf-Compiled Gateway API",
              desc: `Call api.eigna.ai across ${restReference.stats.operationCount} REST operations and ${realtimeReference.stats.channelCount} WebSocket channels with Bearer or replay-safe X-Eigna-PQ-Auth headers.`,
              href: "/api-reference",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.title}
                type="button"
                onClick={() => onNavigate(card.href)}
                className="group flex flex-col items-start gap-2.5 rounded-2xl border border-hairline bg-surface p-5 text-left transition-colors hover:border-hairline-strong cursor-pointer"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-hairline bg-surface-subtle text-ink">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div className="space-y-1">
                  <h3 className="flex items-center gap-1.5 text-[15px] font-semibold text-ink">
                    <span>{card.title}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
                  </h3>
                  <p className="text-xs leading-relaxed text-ink-secondary">{card.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-ink">External Trust Boundary at a Glance</h2>
        <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
          <table className="w-full min-w-[580px] border-collapse text-left text-xs">
            <thead className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Layer</th>
                <th className="px-4 py-3 font-semibold">Protocol</th>
                <th className="px-4 py-3 font-semibold">Authority</th>
                <th className="px-4 py-3 font-semibold">Custody Property</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-ink-secondary">
              <tr>
                <td className="px-4 py-3 font-medium text-ink">Private Model Engine</td>
                <td className="px-4 py-3 font-mono text-ink">eigna:// (eigna-v1)</td>
                <td className="px-4 py-3">Organization Gateway</td>
                <td className="px-4 py-3">Sealed private runtime; encrypted payloads end to end</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-ink">Bots &amp; Harnesses</td>
                <td className="px-4 py-3 font-mono text-ink">ACP (JSON-RPC 2.0)</td>
                <td className="px-4 py-3">Eigna Bots Client</td>
                <td className="px-4 py-3">Client governs sessions, file access, and permission prompts</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-ink">External #plugins</td>
                <td className="px-4 py-3 font-mono text-ink">MCP Side-Port</td>
                <td className="px-4 py-3">Workspace Policy</td>
                <td className="px-4 py-3">Strictly scoped tool surface; zero access to vault keys</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-ink">Client Storage</td>
                <td className="px-4 py-3 font-mono text-ink">Zero-Knowledge Vault</td>
                <td className="px-4 py-3">Device Passkey</td>
                <td className="px-4 py-3">Client encrypts and decrypts locally; server stores ciphertext only</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
