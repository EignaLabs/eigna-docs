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

const ACP_LOCAL_CONNECT_BASH = `# 1. Read the session token written by Eigna Bots Desktop (mode 0600)
TOKEN=$(jq -r .token ~/.eigna-bots/acp.json)

# 2. Initialize a local ACP v1 session over Unix socket (macOS / Linux)
printf '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":1,"authToken":"%s"}}\\n' "$TOKEN" \\
  | nc -U ~/.eigna-bots/acp.sock

# Optional: run headless over stdio for local scripts
eigna-bots-desktop --acp`;

const ACP_SESSION_PROMPT_JSON = `// 1. Open a session for a Bot
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "session/new",
  "params": {
    "authToken": "SESSION_TOKEN",
    "botId": "bot_orchestrator",
    "cwd": "/workspace/acme-payments",
    "mcpServers": [{ "name": "linear", "uri": "eigna://plugin/linear" }]
  }
}

// 2. Send a prompt (streams session/update notifications)
{
  "jsonrpc": "2.0",
  "id": 3,
  "method": "session/prompt",
  "params": {
    "authToken": "SESSION_TOKEN",
    "sessionId": "sess_01",
    "prompt": [{ "type": "text", "text": "Prepare a Factory plan for payment retries." }]
  }
}`;

const ACP_INSPECT_FACTORY_JSON = `// List Bots, Sub-Bots, and VM ownership
{ "jsonrpc": "2.0", "id": 4, "method": "eigna/bots", "params": { "authToken": "SESSION_TOKEN" } }

// Read a Bot's Factory graph (.eigna-factory.json)
{
  "jsonrpc": "2.0",
  "id": 5,
  "method": "eigna/factory",
  "params": { "authToken": "SESSION_TOKEN", "action": "get", "botId": "bot_orchestrator", "language": "en" }
}`;

const ACP_COMPUTER_CONTROL_JSON = `// 1. Capture live screen frame, agent cursor, and selection box
{ "jsonrpc": "2.0", "id": 6, "method": "computer.screen", "params": { "authToken": "SESSION_TOKEN" } }

// 2. Pause agent control immediately when you take over
{ "jsonrpc": "2.0", "id": 7, "method": "computer.control", "params": { "authToken": "SESSION_TOKEN", "action": "pause_agent" } }

// 3. Send an authorized pointer or keyboard action
{ "jsonrpc": "2.0", "id": 8, "method": "computer.input", "params": { "authToken": "SESSION_TOKEN", "action": "click", "x": 640, "y": 420 } }`;

const MCP_CLIENT_CONFIG_JSON = `{
  "mcpServers": {
    "eigna": {
      "type": "http",
      "url": "https://api.eigna.ai/mcp",
      "headers": {
        "Authorization": "Bearer EIGNA_API_KEY"
      }
    }
  }
}`;

const MCP_GATEWAY_CALL_CURL = `# 1. List ready models in your organization
curl -sS -X POST https://api.eigna.ai/mcp \\
  -H "Authorization: Bearer $EIGNA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/call","params":{"name":"list_models","arguments":{}}}'

# 2. Ask one of your organization's Eigna models
curl -sS -X POST https://api.eigna.ai/mcp \\
  -H "Authorization: Bearer $EIGNA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "tools/call",
    "params": {
      "name": "chat",
      "arguments": {
        "model": "eigna://org/ORG_ID/model/MODEL_SLUG",
        "messages": [{ "role": "user", "content": "Check our replay store settings." }]
      }
    }
  }'`;

const MCP_CUSTOM_TOOL_JSON = `{
  "jsonrpc": "2.0",
  "id": 10,
  "result": {
    "tools": [
      {
        "name": "tickets_list_open",
        "description": "Read open tickets.",
        "annotations": { "readOnlyHint": true, "destructiveHint": false }
      },
      {
        "name": "tickets_close",
        "description": "Close a ticket and notify the customer.",
        "annotations": { "readOnlyHint": false, "destructiveHint": true }
      }
    ]
  }
}`;

export function ArchitecturePage({ pathname, onNavigate }: ArchitecturePageProps) {
  const path = normalizePathname(pathname);

  if (path === "/architecture/overview") {
    return (
      <div className="space-y-8">
        <header className="space-y-3 border-b border-hairline pb-6">
          <Badge variant="ice">Architecture</Badge>
          <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">
            System architecture
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
            Eigna isolates models, Bots, and external plugins onto three separate rails. Keys never cross between rails.
          </p>
        </header>

        {/* Visual 3-rail strip */}
        <section className="grid gap-3 sm:grid-cols-3">
          {[
            {
              badge: "eigna://",
              tone: "mineral" as const,
              title: "1. Private models",
              desc: "Post-quantum encrypted chat, specialists, voice, and Vault.",
              href: "/security/post-quantum",
            },
            {
              badge: "ACP v1",
              tone: "ice" as const,
              title: "2. Bots and local apps",
              desc: "JSON-RPC 2.0 sessions, Factory graphs, screen control, and Privacy Firewall.",
              href: "/architecture/acp",
            },
            {
              badge: "MCP",
              tone: "sand" as const,
              title: "3. External #plugins",
              desc: "1-click OAuth, QR channels, 1Password op://, and custom Streamable HTTP MCP.",
              href: "/architecture/plugins-mcp",
            },
          ].map((rail) => (
            <button
              key={rail.title}
              type="button"
              onClick={() => onNavigate(rail.href)}
              className="group flex flex-col items-start gap-2 rounded-[4px] border border-hairline bg-surface p-4 text-left transition-colors hover:border-hairline-strong cursor-pointer"
            >
              <Badge variant={rail.tone}>{rail.badge}</Badge>
              <h2 className="flex items-center gap-1.5 text-sm font-medium text-ink">
                <span>{rail.title}</span>
                <ArrowRight className="h-3.5 w-3.5 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary">{rail.desc}</p>
            </button>
          ))}
        </section>

        <FigureArchitecture />

        <section className="space-y-3">
          <h2 className="text-lg font-normal tracking-tight text-ink">What each rail can access</h2>
          <div className="overflow-x-auto rounded-[4px] border border-hairline bg-surface">
            <table className="w-full min-w-[580px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-xs text-ink-muted">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">Access</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">eigna:// models</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">ACP Bots</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">MCP #plugins</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                <tr>
                  <td className="px-4 py-2.5 font-medium text-ink">Unmasked prompts</td>
                  <td className="px-4 py-2.5">Yes (PQ-encrypted)</td>
                  <td className="px-4 py-2.5">Bots only; external apps get masked text</td>
                  <td className="px-4 py-2.5">Scoped tool args only</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-ink">Private eigna_pq1 key</td>
                  <td className="px-4 py-2.5">Never (device only)</td>
                  <td className="px-4 py-2.5">Never</td>
                  <td className="px-4 py-2.5">Never</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-ink">Raw vault plaintext</td>
                  <td className="px-4 py-2.5">Never</td>
                  <td className="px-4 py-2.5">Passkey unlock only</td>
                  <td className="px-4 py-2.5">Never</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-ink">Writes and commands</td>
                  <td className="px-4 py-2.5">No</td>
                  <td className="px-4 py-2.5">Approval prompt</td>
                  <td className="px-4 py-2.5">Paused in Needs you</td>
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
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="ice">ACP v1 · JSON-RPC 2.0</Badge>
            <Badge variant="mineral">Local socket and Mobile Remote Computer</Badge>
          </div>
          <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">
            Bots and ACP
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
            Connect scripts, local AI apps, or Eigna Bots Mobile to your Bots over JSON-RPC 2.0.
          </p>
        </header>

        {/* Visual 2-direction summary */}
        <section className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-[4px] border border-hairline bg-surface p-4">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <h2 className="text-sm font-medium text-ink">Eigna Bots &rarr; Local AI app</h2>
              <Badge variant="ice">Outbound</Badge>
            </div>
            <p className="text-xs leading-relaxed text-ink-secondary">
              Eigna Bots launches local tools inside your session <code className="font-mono text-ink">cwd</code>, masks
              secrets with the Privacy Firewall, and requires approval before writes.
            </p>
          </div>
          <div className="rounded-[4px] border border-hairline bg-surface p-4">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <h2 className="text-sm font-medium text-ink">Mobile / Script &rarr; Eigna Bots Desktop</h2>
              <Badge variant="mineral">Inbound</Badge>
            </div>
            <p className="text-xs leading-relaxed text-ink-secondary">
              Your phone or script connects to Eigna Bots Desktop to prompt Bots, inspect Factory graphs, and view or
              control your computer screen.
            </p>
          </div>
        </section>

        {/* 3-step visual quickstart */}
        <section className="space-y-3">
          <h2 className="text-lg font-normal tracking-tight text-ink">Connect in 3 steps</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["01", "Read the session token", "Open ~/.eigna-bots/acp.json (mode 0600) for the active socket and 32-byte token."],
              ["02", "Send initialize", "Pass X-Eigna-Acp-Token or params.authToken. Invalid tokens fail closed with -32001."],
              ["03", "Call a Bot or screen", "Use session/new + session/prompt, eigna/factory, or computer.screen."],
            ].map(([step, title, body]) => (
              <div key={step} className="rounded-[4px] border border-hairline bg-surface p-4">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-[3px] border border-hairline-strong bg-canvas font-mono text-[11px] text-ink">
                    {step}
                  </span>
                  <h3 className="text-sm font-medium text-ink">{title}</h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-secondary">{body}</p>
              </div>
            ))}
          </div>

          <CodeBlock
            tabs={[
              { id: "connect", label: "Connect (bash)", language: "bash", code: ACP_LOCAL_CONNECT_BASH },
              { id: "prompt", label: "Prompt a Bot", language: "json", code: ACP_SESSION_PROMPT_JSON },
              { id: "factory", label: "Bots and Factory", language: "json", code: ACP_INSPECT_FACTORY_JSON },
              { id: "screen", label: "Screen control", language: "json", code: ACP_COMPUTER_CONTROL_JSON },
            ]}
          />
          <p className="text-xs text-ink-muted">
            Replace <code className="font-mono text-ink">SESSION_TOKEN</code> with{" "}
            <code className="font-mono text-ink">.token</code> from{" "}
            <code className="font-mono text-ink">~/.eigna-bots/acp.json</code>. A valid call returns{" "}
            <code className="font-mono text-ink">protocolVersion: 1</code> and{" "}
            <code className="font-mono text-ink">agentCapabilities.eigna.inspectionMethods</code>.
          </p>
        </section>

        {/* Compact Transports table */}
        <section className="space-y-3">
          <h2 className="text-lg font-normal tracking-tight text-ink">Transports</h2>
          <div className="overflow-x-auto rounded-[4px] border border-hairline bg-surface">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-xs text-ink-muted">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">Target</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Endpoint</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Security</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                <tr>
                  <td className="px-4 py-2.5 font-medium text-ink whitespace-nowrap">macOS and Linux</td>
                  <td className="px-4 py-2.5 font-mono text-ink whitespace-nowrap">~/.eigna-bots/acp.sock</td>
                  <td className="px-4 py-2.5">Unix socket (0600) + session token</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-ink whitespace-nowrap">Windows</td>
                  <td className="px-4 py-2.5 font-mono text-ink whitespace-nowrap">127.0.0.1:PORT</td>
                  <td className="px-4 py-2.5">Loopback TCP + session token</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-ink whitespace-nowrap">Headless CLI</td>
                  <td className="px-4 py-2.5 font-mono text-ink whitespace-nowrap">eigna-bots-desktop --acp</td>
                  <td className="px-4 py-2.5">Line-delimited JSON-RPC over stdio</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-ink whitespace-nowrap">Mobile Remote Computer</td>
                  <td className="px-4 py-2.5 font-mono text-ink whitespace-nowrap">TAILSCALE_IP:17945</td>
                  <td className="px-4 py-2.5">Opt-in (EIGNA_ACP_BIND override) + QR token</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Compact Methods table */}
        <section className="space-y-3">
          <h2 className="text-lg font-normal tracking-tight text-ink">Methods reference</h2>
          <div className="overflow-x-auto rounded-[4px] border border-hairline bg-surface">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-xs text-ink-muted">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">Method</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Group</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                {[
                  ["initialize", "ACP v1", "Negotiate protocol v1 and list supported capabilities."],
                  ["session/new", "ACP v1", "Open a session bound to a Bot, cwd, and allowed #plugins."],
                  ["session/prompt (chat.send)", "ACP v1", "Send a prompt; streams session/update chunks."],
                  ["session/request_permission", "ACP v1", "Pause until Eigna Bots approves or denies a sensitive action."],
                  ["session/cancel", "ACP v1", "Abort an active turn and stop child processes."],
                  ["eigna/status (app.state)", "Inspect", "Read active org, route, models, devices, and cloud quota."],
                  ["eigna/bots (bots.list)", "Inspect", "List top-level Bots, Sub-Bots, and vm_owner_bot_id."],
                  ["bots.messages", "Inspect", "Read recent messages for a Bot or Group."],
                  ["eigna/plugins · eigna/approvals", "Inspect", "List connected plugins or pending Needs you approvals."],
                  ["eigna/factory", "Workflow", "Read a Bot's Factory graph (.eigna-factory.json) and gates."],
                  ["eigna/canvas · requestChange", "Canvas", "Inspect artifacts or request a Canvas revision."],
                  ["computer.screen", "Control", "Capture live local screen frame, cursor, and selection box."],
                  ["computer.input", "Control", "Send click, move, drag_select, type, key, or scroll."],
                  ["computer.control", "Control", "Enable, disable, or pause agent control immediately."],
                ].map(([method, group, desc]) => (
                  <tr key={method}>
                    <td className="px-4 py-2 font-mono font-medium text-ink whitespace-nowrap">{method}</td>
                    <td className="px-4 py-2 whitespace-nowrap">
                      <Badge variant={group === "Control" ? "sand" : group === "ACP v1" ? "ice" : "default"}>
                        {group}
                      </Badge>
                    </td>
                    <td className="px-4 py-2">{desc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Next links */}
        <div className="flex flex-wrap gap-4 border-t border-hairline pt-4 text-xs">
          <button
            type="button"
            onClick={() => onNavigate("/architecture/plugins-mcp")}
            className="inline-flex items-center gap-1.5 text-ice-700 hover:underline dark:text-ice-300 cursor-pointer"
          >
            Next: Bots and MCP plugins
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/security/privacy-firewall")}
            className="inline-flex items-center gap-1.5 text-ice-700 hover:underline dark:text-ice-300 cursor-pointer"
          >
            See Privacy firewall
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  if (path === "/architecture/plugins-mcp") {
    return (
      <div className="space-y-8">
        <header className="space-y-3 border-b border-hairline pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="mineral">Streamable HTTP MCP</Badge>
            <Badge variant="ice">2025-06-18 and 2025-03-26</Badge>
          </div>
          <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">
            Bots and MCP plugins
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
            Connect external tools to your Bots, or call your Eigna models from any MCP-compatible IDE or agent.
          </p>
        </header>

        {/* Two clear tracks */}
        <section className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-[4px] border border-hairline bg-surface p-4">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <h2 className="text-sm font-medium text-ink">A. Add plugins to your Bots</h2>
              <Badge variant="mineral">Inside Eigna Bots</Badge>
            </div>
            <p className="text-xs leading-relaxed text-ink-secondary">
              Open <strong className="font-medium text-ink">Settings &rarr; Plugins</strong> to connect 1-click OAuth,
              QR channels, 1Password <code className="font-mono text-ink">op://</code>, or any custom MCP URL.
            </p>
          </div>
          <div className="rounded-[4px] border border-hairline bg-surface p-4">
            <div className="mb-1.5 flex items-center justify-between gap-2">
              <h2 className="text-sm font-medium text-ink">B. Call Eigna from your IDE or agent</h2>
              <Badge variant="ice">POST /mcp</Badge>
            </div>
            <p className="text-xs leading-relaxed text-ink-secondary">
              Point any MCP client at <code className="font-mono text-ink">https://api.eigna.ai/mcp</code> with your
              Bearer key or <code className="font-mono text-ink">X-Eigna-PQ-Auth</code> to call{" "}
              <code className="font-mono text-ink">list_models</code> and <code className="font-mono text-ink">chat</code>.
            </p>
          </div>
        </section>

        {/* Track A: Plugin routes */}
        <section className="space-y-3">
          <h2 className="text-lg font-normal tracking-tight text-ink">Plugin connection types</h2>
          <div className="overflow-x-auto rounded-[4px] border border-hairline bg-surface">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-xs text-ink-muted">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">Route</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Plugins</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Write safety</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                <tr>
                  <td className="px-4 py-2.5 font-medium text-ink whitespace-nowrap">1-click OAuth</td>
                  <td className="px-4 py-2.5">Google Workspace (Gmail, Calendar, Drive, Sheets, Docs, Slides), GitHub, Slack, Linear, Stripe</td>
                  <td className="px-4 py-2.5">Writes pause in Needs you</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-ink whitespace-nowrap">1Password Touch ID</td>
                  <td className="px-4 py-2.5">1Password Desktop app (Connect Server under Advanced)</td>
                  <td className="px-4 py-2.5">op:// refs only; 0 raw secrets</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-ink whitespace-nowrap">QR channels</td>
                  <td className="px-4 py-2.5">Telegram, Personal WhatsApp, Signal</td>
                  <td className="px-4 py-2.5">QR links only; scans on prompt</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-ink whitespace-nowrap">Custom MCP HTTP</td>
                  <td className="px-4 py-2.5">Any Streamable HTTP 2025-03-26 server (plus Figma, Blender, X, Zernio, Higgsfield, Edel)</td>
                  <td className="px-4 py-2.5">destructiveHint: true pauses</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {/* Track A: 3-step Custom MCP */}
        <section className="space-y-3">
          <h2 className="text-lg font-normal tracking-tight text-ink">Add a custom MCP server</h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ["01", "Register the URL", "Go to Settings -> Plugins -> Add custom MCP. Set a slug, HTTPS URL, and Bearer token or op:// ref."],
              ["02", "Discover tools", "Eigna Bots calls initialize and tools/list, then binds the plugin to eigna://plugin/SLUG."],
              ["03", "Gate writes", "Mark mutating tools with annotations.destructiveHint: true so they pause in Needs you."],
            ].map(([step, title, body]) => (
              <div key={step} className="rounded-[4px] border border-hairline bg-surface p-4">
                <div className="flex items-center gap-2">
                  <span className="inline-flex h-6 w-6 items-center justify-center rounded-[3px] border border-hairline-strong bg-canvas font-mono text-[11px] text-ink">
                    {step}
                  </span>
                  <h3 className="text-sm font-medium text-ink">{title}</h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-ink-secondary">{body}</p>
              </div>
            ))}
          </div>
          <CodeBlock title="Example tools/list response with destructiveHint" language="json" code={MCP_CUSTOM_TOOL_JSON} />
        </section>

        {/* Track B: Call Eigna's hosted MCP server */}
        <section className="space-y-3">
          <h2 className="text-lg font-normal tracking-tight text-ink">
            Call Eigna&rsquo;s hosted MCP server (<code className="font-mono text-base">POST /mcp</code>)
          </h2>
          <p className="text-xs leading-relaxed text-ink-secondary">
            Stateless Streamable HTTP (<code className="font-mono text-ink">2025-06-18</code> /{" "}
            <code className="font-mono text-ink">2025-03-26</code>) with{" "}
            <code className="font-mono text-ink">Cache-Control: no-store</code>. Exposes{" "}
            <code className="font-mono text-ink">list_models</code> (<code className="font-mono text-ink">McpListModels</code>)
            and <code className="font-mono text-ink">chat</code> (<code className="font-mono text-ink">McpChat</code>).
          </p>
          <CodeBlock
            tabs={[
              { id: "config", label: "MCP client config", language: "json", code: MCP_CLIENT_CONFIG_JSON },
              { id: "curl", label: "Call list_models and chat (cURL)", language: "bash", code: MCP_GATEWAY_CALL_CURL },
            ]}
          />
          <p className="text-xs text-ink-muted">
            Replace <code className="font-mono text-ink">EIGNA_API_KEY</code>,{" "}
            <code className="font-mono text-ink">ORG_ID</code>, and{" "}
            <code className="font-mono text-ink">MODEL_SLUG</code> with values from{" "}
            <code className="font-mono text-ink">list_models</code>.
          </p>
        </section>

        {/* Security rules strip */}
        <section className="grid gap-3 sm:grid-cols-3">
          {[
            ["Zero vault key access", "Plugins never read eigna_pq1 keys, Passkeys, or encrypted /v1/vault/records."],
            ["Strict URI scoping", "Lowercase eigna://plugin/SLUG rejects .., query smuggling, and non-ASCII."],
            ["Fail-closed tools", "Unknown tool names or bad args return JSON-RPC -32602 with zero side effects."],
          ].map(([title, desc]) => (
            <div key={title} className="rounded-[4px] border border-hairline bg-surface p-3.5">
              <h3 className="text-xs font-medium text-ink">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{desc}</p>
            </div>
          ))}
        </section>

        <div className="flex flex-wrap gap-4 border-t border-hairline pt-4 text-xs">
          <button
            type="button"
            onClick={() => onNavigate("/api-reference/op/call-mcp")}
            className="inline-flex items-center gap-1.5 font-mono text-ice-700 hover:underline dark:text-ice-300 cursor-pointer"
          >
            POST /mcp OpenAPI spec
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/api-reference/op/list-plugin-oauth-providers")}
            className="inline-flex items-center gap-1.5 font-mono text-ice-700 hover:underline dark:text-ice-300 cursor-pointer"
          >
            GET /v1/plugins/oauth/providers
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // Default: Introduction (/)
  return (
    <div className="space-y-9">
      <header className="space-y-4 border-b border-hairline pb-7">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="mineral">eigna-v1 Post-Quantum</Badge>
          <Badge variant="default">{restReference.stats.operationCount} REST operations</Badge>
          <Badge variant="default">{realtimeReference.stats.channelCount} Realtime channels</Badge>
          <Badge variant="default">{protoReference.stats.protoFileCount} Protobuf schemas</Badge>
        </div>
        <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">
          AI of your own, Bots of your own.
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
          Build private own-weight models and run autonomous Bots with ACP, MCP plugins, and a Protobuf-verified API.
        </p>
        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => onNavigate("/getting-started")}
            className="inline-flex h-9 items-center gap-1.5 rounded-full bg-ink px-4 text-sm font-normal text-canvas transition-opacity hover:opacity-90 cursor-pointer"
          >
            <span>Getting started</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/architecture/acp")}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-hairline bg-surface px-4 text-sm font-normal text-ink transition-colors hover:border-hairline-strong cursor-pointer"
          >
            <span>Bots ACP</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/architecture/plugins-mcp")}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-hairline bg-surface px-4 text-sm font-normal text-ink transition-colors hover:border-hairline-strong cursor-pointer"
          >
            <span>MCP plugins</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/api-reference")}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-hairline bg-surface px-4 text-sm font-normal text-ink transition-colors hover:border-hairline-strong cursor-pointer"
          >
            <span>REST API</span>
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/sdks")}
            className="inline-flex h-9 items-center gap-1.5 rounded-full border border-hairline bg-surface px-4 text-sm font-normal text-ink transition-colors hover:border-hairline-strong cursor-pointer"
          >
            <span>SDKs</span>
          </button>
        </div>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-normal tracking-tight text-ink">Start here</h2>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              title: "Getting started",
              desc: "Set up app.eigna.ai, install Eigna Bots, and enable Founder, Student, or Factory templates.",
              href: "/getting-started",
            },
            {
              title: "Bots and ACP",
              desc: "Connect over acp.sock or port 17945 for Bots, Factory graphs, and screen control.",
              href: "/architecture/acp",
            },
            {
              title: "Bots and MCP plugins",
              desc: "Attach OAuth apps, QR channels, 1Password, or custom MCP servers; call POST /mcp.",
              href: "/architecture/plugins-mcp",
            },
            {
              title: "Models, Voice and Notes",
              desc: "Eigna Base routing, Live Voice, and bot-free Meeting Notes (/v1/meetings/notes).",
              href: "/architecture/specialist-models",
            },
            {
              title: "Cloud Bots and Control",
              desc: "1 VM per top-level Bot, 0 per Group, live desktop screen control, and Mobile sync.",
              href: "/architecture/cloud-bots",
            },
            {
              title: "Plans and Safety",
              desc: "Free Local vs Pro (€50/mo) and Enterprise (€0.00/token), dedicated GPUs, and safety ablation.",
              href: "/architecture/plans",
            },
          ].map((item) => (
            <button
              key={item.href}
              type="button"
              onClick={() => onNavigate(item.href)}
              className="group flex flex-col items-start gap-1.5 rounded-[4px] border border-hairline bg-surface p-4 text-left transition-colors hover:border-hairline-strong cursor-pointer"
            >
              <h3 className="flex items-center gap-1.5 text-sm font-medium text-ink">
                <span>{item.title}</span>
                <ArrowRight className="h-3.5 w-3.5 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
              </h3>
              <p className="text-xs leading-relaxed text-ink-secondary">{item.desc}</p>
            </button>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <FigureArchitecture />
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-normal tracking-tight text-ink">Security and API foundations</h2>
        <div className="grid gap-3 sm:grid-cols-2">
          {[
            {
              icon: ShieldCheck,
              title: "Hybrid post-quantum (eigna://)",
              desc: "X25519 + ML-KEM-1024, Ed25519 + ML-DSA-87, HKDF-SHA-384, and AES-256-GCM.",
              href: "/security/post-quantum",
            },
            {
              icon: KeyRound,
              title: "Zero-knowledge client vaults",
              desc: "Keys stay on your device behind Passkey verification; remote storage holds ciphertext only.",
              href: "/security/zero-knowledge-vault",
            },
            {
              icon: Filter,
              title: "Privacy firewall",
              desc: "Masks secrets to [EIGNA_..._N] before turns leave eigna:// for external local apps.",
              href: "/security/privacy-firewall",
            },
            {
              icon: Terminal,
              title: "Protobuf-verified gateway API",
              desc: `${restReference.stats.operationCount} REST ops, Meeting Notes CRUD, and ${realtimeReference.stats.channelCount} WebSocket channels on api.eigna.ai.`,
              href: "/api-reference",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.title}
                type="button"
                onClick={() => onNavigate(card.href)}
                className="group flex items-start gap-3 rounded-[4px] border border-hairline bg-surface p-4 text-left transition-colors hover:border-hairline-strong cursor-pointer"
              >
                <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-[3px] border border-hairline bg-canvas text-ink">
                  <Icon className="h-4 w-4" />
                </div>
                <div className="space-y-1">
                  <h3 className="flex items-center gap-1.5 text-sm font-medium text-ink">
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
    </div>
  );
}
