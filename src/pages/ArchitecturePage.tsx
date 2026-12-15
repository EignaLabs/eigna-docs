import { Block, Callout, Note, Onward, OnwardLink, PageHead, Points, Section, Steps, Table, Term } from "@/components/docs/blocks";
import { FigureArchitecture } from "@/components/figures/FigureArchitecture";
import { CodeBlock } from "@/components/ui/code-block";
import { Method } from "@/components/ui/Method";
import { Link } from "@/lib/router";

const ACP_LOCAL_CONNECT_BASH = `# 1. Read your local session token from Eigna Bots Desktop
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

// Read a Bot's Factory workflow graph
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

const ACP_HOSTED_CLI_BASH = `# Check hosted ACP status and list ready models
eigna acp status
eigna acp models

# Send a prompt to https://api.eigna.ai/acp
eigna acp prompt "Prepare a Factory plan for payment retries."

# Run a local stdio ACP bridge backed by the hosted gateway
eigna acp serve`;

const ACP_HOSTED_CURL = `# 1. Initialize hosted ACP v1 with your eigna_pq1_... API key
curl -sS -X POST https://api.eigna.ai/acp \\
  -H "Authorization: Bearer $EIGNA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"initialize","params":{"protocolVersion":1}}'

# 2. Send a prompt over hosted ACP
curl -sS -X POST https://api.eigna.ai/acp \\
  -H "Authorization: Bearer $EIGNA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "jsonrpc": "2.0",
    "id": 2,
    "method": "session/prompt",
    "params": {
      "model": "eigna://org/ORG_ID/model/MODEL_SLUG",
      "prompt": [{ "type": "text", "text": "Prepare a Factory plan for payment retries." }]
    }
  }'`;

const MCP_CLI_BRIDGE_BASH = `# List tools and call list_models with post-quantum request signing
eigna mcp list-tools
eigna mcp call list_models

# Expose a local stdio MCP server for editors and agents
eigna mcp serve`;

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
        "messages": [{ "role": "user", "content": "Summarize our latest deployment checklist." }]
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

export function ArchitecturePage({ pathname }: { pathname: string }) {
  if (pathname === "/architecture/acp") return <AcpPage />;
  if (pathname === "/architecture/plugins-mcp") return <PluginsPage />;
  return <OverviewPage />;
}

function OverviewPage() {
  return (
    <>
      <PageHead title="System architecture">
        <p>Eigna keeps models, Bots and outside plugins on three separate rails. Keys never cross from one to another.</p>
      </PageHead>

      <Section id="three-rails" title="Three rails, kept apart" lead="Choose a rail to see where it leads, with an example of what travels on it.">
        <FigureArchitecture />
      </Section>

      <Section id="what-each-rail-does" title="What each rail does">
        <Points
          columns={3}
          items={[
            {
              icon: "model",
              title: "Private models",
              body: (
                <>
                  Chat, specialists, voice and the vault, encrypted on <Term>eigna://</Term>.{" "}
                  <Link href="/security/post-quantum" className="link-text">Post-quantum security</Link>
                </>
              ),
            },
            {
              icon: "bot",
              title: "Bots and local apps",
              body: (
                <>
                  JSON-RPC 2.0 sessions, Factory graphs, screen control and the privacy firewall over ACP.{" "}
                  <Link href="/architecture/acp" className="link-text">Bots and ACP</Link>
                </>
              ),
            },
            {
              icon: "plugin",
              title: "Outside plugins",
              body: (
                <>
                  One-click OAuth, QR channels, 1Password <Term>op://</Term> references and your own servers over MCP.{" "}
                  <Link href="/architecture/plugins-mcp" className="link-text">Bots and MCP plugins</Link>
                </>
              ),
            },
          ]}
        />
      </Section>

      <Section id="access" title="What each rail can reach">
        <Table
          columns={["Access", "Models on eigna://", "Bots over ACP", "Plugins over MCP"]}
          rows={[
            ["Unmasked prompts", "Yes, post-quantum encrypted", "Bots only. Outside apps get masked text", "Scoped tool arguments only"],
            ["Private custody keys", "Never, they stay on the device", "Never", "Never"],
            ["Plain text of the vault", "Never", "Only after a passkey unlock", "Never"],
            ["Writes and commands", "No", "Asks you first", "Paused in Needs you"],
          ]}
        />
      </Section>
    </>
  );
}

const ACP_METHODS: [group: string, rows: [string, string][]][] = [
  [
    "Session",
    [
      ["initialize", "Agree on protocol version 1 and list what both sides support."],
      ["session/new", "Open a session for a Bot, with a working folder and the plugins it may use."],
      ["session/prompt (chat.send)", "Send a prompt. The answer streams back as session/update."],
      ["session/request_permission", "Wait until Eigna Bots allows or refuses a sensitive action."],
      ["session/cancel", "Stop the running turn and its child processes."],
    ],
  ],
  [
    "Read",
    [
      ["eigna/status (app.state)", "The active organization, route, models, devices and cloud quota."],
      ["eigna/bots (bots.list)", "Your Bots, their Sub-Bots and which VM belongs to whom."],
      ["bots.messages", "Recent messages of a Bot or a Group."],
      ["eigna/plugins, eigna/approvals", "Connected plugins, or what is waiting in Needs you."],
      ["eigna/factory", "The Factory workflow graph of a Bot, with its gates."],
      ["eigna/canvas, requestChange", "Look at an artifact, or ask for a new version of it."],
    ],
  ],
  [
    "Control",
    [
      ["computer.screen", "The live screen with the cursor and the selection box."],
      ["computer.input", "Click, move, drag_select, type, key or scroll."],
      ["computer.control", "Turn agent control on or off, or pause it at once."],
    ],
  ],
];

function AcpPage() {
  return (
    <>
      <PageHead
        title="Bots and ACP"
        facts={[
          ["Protocol", "ACP v1"],
          ["Encoding", "JSON-RPC 2.0"],
          ["Endpoints", "Local socket, LAN or https://api.eigna.ai/acp"],
        ]}
      >
        <p>Connect scripts, local AI apps, the Eigna CLI or Eigna Bots on your phone to your Bots and hosted models.</p>
      </PageHead>

      <Section id="directions" title="Two directions">
        <Points
          items={[
            {
              icon: "arrow-right",
              title: "From Eigna Bots to a local AI app",
              body: (
                <>
                  Eigna Bots starts local tools in the working folder of your session (<Term>cwd</Term>), masks secrets with
                  the privacy firewall and asks you before anything is written.
                </>
              ),
            },
            {
              icon: "arrow-left",
              title: "From a phone or a script to Eigna Bots",
              body: "Your phone or your script connects to Eigna Bots on the desktop to prompt Bots, read Factory graphs, and see or control the screen.",
            },
          ]}
        />
      </Section>

      <Section id="connect" title="Connect in three steps">
        <Steps
          steps={[
            { title: "Read the session token", body: "Eigna Bots on the desktop writes the socket path and the session token to a file in your home folder." },
            { title: "Send initialize", body: <>Pass the token as <Term>params.authToken</Term>. An invalid token is refused.</> },
            { title: "Call a Bot or the screen", body: <>Use <Term>session/new</Term> with <Term>session/prompt</Term>, <Term>eigna/factory</Term> or <Term>computer.screen</Term>.</> },
          ]}
        />
        <CodeBlock
          title="ACP examples"
          tabs={[
            { id: "connect", label: "Connect", language: "bash", code: ACP_LOCAL_CONNECT_BASH },
            { id: "prompt", label: "Prompt a Bot", language: "json", code: ACP_SESSION_PROMPT_JSON },
            { id: "factory", label: "Bots and Factory", language: "json", code: ACP_INSPECT_FACTORY_JSON },
            { id: "screen", label: "Screen control", language: "json", code: ACP_COMPUTER_CONTROL_JSON },
          ]}
        />
        <Note>
          Replace <Term>SESSION_TOKEN</Term> with <Term>.token</Term> from <Term>~/.eigna-bots/acp.json</Term>. A valid call
          returns <Term>protocolVersion: 1</Term> and <Term>agentCapabilities.eigna.inspectionMethods</Term>.
        </Note>
      </Section>

      <Section
        id="hosted-acp"
        title="Hosted gateway ACP"
        lead={
          <p>
            <Method name="POST" className="text-[13.5px]" /> <Term>https://api.eigna.ai/acp</Term> runs ACP over HTTPS for
            remote scripts, CI jobs and the <Link href="/cli" className="link-text">Eigna CLI</Link>. It uses the same
            one-time <Term>eigna_pq1_...</Term> API key as REST and MCP, signed per request with post-quantum proof of
            possession in <Term>eigna</Term> and <Term>eigna-sdk</Term>, or sent as a Bearer token over TLS 1.3.
          </p>
        }
      >
        <Block>
          <CodeBlock
            title="Hosted ACP examples"
            tabs={[
              { id: "cli", label: "Eigna CLI", language: "bash", code: ACP_HOSTED_CLI_BASH },
              { id: "curl", label: "cURL", language: "bash", code: ACP_HOSTED_CURL },
            ]}
          />
        </Block>
        <Note>
          Run <Term>eigna auth login</Term> once and <Term>eigna acp</Term> signs every request without putting your
          secret key on the wire. See the <Link href="/cli" className="link-text">Eigna CLI guide</Link> for setup.
        </Note>
      </Section>

      <Section id="transports" title="Transports">
        <Table
          columns={["Where", "Endpoint", "How it is protected"]}
          rows={[
            ["Hosted gateway", <Term key="e">POST https://api.eigna.ai/acp</Term>, <>One-time <Term>eigna_pq1_...</Term> key, signed by <Term>eigna</Term> or <Term>eigna-sdk</Term>, or Bearer over TLS 1.3</>],
            ["macOS and Linux", <Term key="e">~/.eigna-bots/acp.sock</Term>, "Unix socket for its owner only, plus the session token"],
            ["Windows", <Term key="e">127.0.0.1:PORT</Term>, "Loopback TCP, plus the session token"],
            ["Without a window", <Term key="e">eigna-bots-desktop --acp</Term>, "One JSON-RPC message per line over stdio"],
            ["From your phone", <Term key="e">PRIVATE_LAN_HOST:17945</Term>, "Off until you allow it, then a session token by QR code"],
          ]}
        />
      </Section>

      <Section id="methods" title="Methods">
        {ACP_METHODS.map(([group, rows]) => (
          <Block key={group} className="mt-9" reveal={false}>
            <h3 className="t-h3">{group}</h3>
            <Table className="mt-4" widths="38% auto" columns={["Method", "What it does"]} rows={rows.map(([name, text]) => [<span key="n" className="[overflow-wrap:anywhere]">{name}</span>, text])} />
          </Block>
        ))}
      </Section>

      <Onward>
        <OnwardLink href="/cli">Use eigna acp from the CLI</OnwardLink>
        <OnwardLink href="/architecture/plugins-mcp">Connect plugins to your Bots</OnwardLink>
        <OnwardLink href="/security/privacy-firewall">See what the privacy firewall masks</OnwardLink>
      </Onward>
    </>
  );
}

function PluginsPage() {
  return (
    <>
      <PageHead
        title="Bots and MCP plugins"
        facts={[
          ["Transport", "Streamable HTTP"],
          ["Protocol versions", "2025-06-18 and 2025-03-26"],
          ["Hosted server", "https://api.eigna.ai/mcp"],
        ]}
      >
        <p>Connect outside tools to your Bots, or call your Eigna models from any MCP client, editor or agent.</p>
      </PageHead>

      <Section id="two-ways" title="Two ways to use MCP">
        <Points
          items={[
            {
              icon: "plugin",
              title: "Give your Bots plugins",
              body: (
                <>
                  In Eigna Bots, open Settings and then Plugins. Connect an app with one click, a channel by QR code, 1Password
                  with <Term>op://</Term>, or any MCP address of your own.
                </>
              ),
            },
            {
              icon: "terminal",
              title: "Call Eigna from your editor or agent",
              body: (
                <>
                  Point an MCP client at <Term>https://api.eigna.ai/mcp</Term> with your API key to use <Term>list_models</Term>{" "}
                  and <Term>chat</Term>.
                </>
              ),
            },
          ]}
        />
      </Section>

      <Section id="plugin-types" title="How plugins connect">
        <Table
          columns={["Way", "Plugins", "What happens on a write"]}
          rows={[
            ["One-click OAuth", "Google Workspace (Gmail, Calendar, Drive, Sheets, Docs, Slides), GitHub, Slack, Linear, Stripe", "It waits in Needs you"],
            ["1Password with Touch ID", "The 1Password desktop app. Connect Server is under Advanced", "Only op:// references are used, never the secret itself"],
            ["QR channels", "Telegram, personal WhatsApp, Signal", "QR links only, scanned when you ask for it"],
            ["Your own MCP server", "Any Streamable HTTP 2025-03-26 server, such as Figma, Blender or your own HTTPS server", <>Tools with <Term>destructiveHint: true</Term> wait</>],
          ]}
        />
      </Section>

      <Section id="custom-server" title="Add your own MCP server">
        <Steps
          steps={[
            { title: "Register the address", body: <>In Settings, open Plugins and choose Add custom MCP. Set a slug, the HTTPS address, and a Bearer token or an <Term>op://</Term> reference.</> },
            { title: "Let it find the tools", body: <>Eigna Bots calls <Term>initialize</Term> and <Term>tools/list</Term>, then binds the plugin to <Term>eigna://plugin/SLUG</Term>.</> },
            { title: "Mark what writes", body: <>Give tools that change something <Term>annotations.destructiveHint: true</Term>, so they wait in Needs you.</> },
          ]}
        />
        <CodeBlock title="A tools/list response with destructiveHint" language="json" code={MCP_CUSTOM_TOOL_JSON} />
      </Section>

      <Section
        id="hosted-server"
        title="Call the hosted MCP server"
        lead={
          <p>
            <Method name="POST" className="text-[13.5px]" /> <Term>https://api.eigna.ai/mcp</Term> speaks stateless Streamable HTTP (
            2025-06-18 and 2025-03-26) and answers with <Term>Cache-Control: no-store</Term>. It offers two tools:{" "}
            <Term>list_models</Term> (<Term>McpListModels</Term>) and <Term>chat</Term> (<Term>McpChat</Term>).
          </p>
        }
      >
        <Block>
          <CodeBlock
            title="Hosted MCP examples"
            tabs={[
              { id: "config", label: "Client configuration", language: "json", code: MCP_CLIENT_CONFIG_JSON },
              { id: "cli", label: "Eigna CLI bridge", language: "bash", code: MCP_CLI_BRIDGE_BASH },
              { id: "curl", label: "List models and chat", language: "bash", code: MCP_GATEWAY_CALL_CURL },
            ]}
          />
        </Block>
        <Note>
          Replace <Term>EIGNA_API_KEY</Term>, <Term>ORG_ID</Term> and <Term>MODEL_SLUG</Term> with your own values. The last two
          come from <Term>list_models</Term>.
        </Note>
        <Callout icon="terminal" title="One key for REST, MCP and ACP, plus a stdio bridge">
          The same one-time <Term>eigna_pq1_...</Term> key authenticates REST, <Term>https://api.eigna.ai/mcp</Term> and{" "}
          <Term>https://api.eigna.ai/acp</Term>. If your editor expects a local stdio MCP server, run{" "}
          <Term>eigna mcp serve</Term> so the <Link href="/cli" className="link-text">Eigna CLI</Link> handles
          post-quantum request signing for you.
        </Callout>
      </Section>

      <Section id="plugin-safety" title="What a plugin can never do">
        <Points
          columns={3}
          items={[
            { icon: "lock", title: "Read a vault key", body: "Plugins never see private custody keys, passkeys or the encrypted vault." },
            { icon: "link", title: "Leave its own address", body: <><Term>eigna://plugin/SLUG</Term> is lowercase only. Two dots, smuggled queries and characters outside ASCII are refused.</> },
            { icon: "close", title: "Guess a tool", body: <>An unknown tool or a wrong argument returns JSON-RPC <Term>-32602</Term>, and nothing happens.</> },
          ]}
        />
      </Section>

      <Callout icon="server" title="The endpoint in full">
        Parameters, schemas and status codes of <Term>POST https://api.eigna.ai/mcp</Term> are in the{" "}
        <Link href="/api-reference/op/call-mcp" className="link-text">REST API reference</Link>.
      </Callout>
    </>
  );
}
