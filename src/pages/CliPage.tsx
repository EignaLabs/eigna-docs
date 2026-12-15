import { Block, Callout, Note, Onward, OnwardLink, PageHead, Points, Section, Steps, Table, Term } from "@/components/docs/blocks";
import { GitHubMark } from "@/components/icons/Icon";
import { CodeBlock } from "@/components/ui/code-block";
import { Link } from "@/lib/router";

const INSTALL_SHELL = `curl -fsSL https://raw.githubusercontent.com/EignaLabs/eigna-cli/main/install.sh | sh`;

const INSTALL_CARGO = `cargo install --git https://github.com/EignaLabs/eigna-cli eigna-cli`;

const AUTH_BROWSER = `# Open https://app.eigna.ai/oauth/authorize and save your one-time key in ~/.eigna/credentials.json (0600)
eigna auth login

# Check the signed-in account, workspace and key state
eigna auth status

# Print a fresh one-time eigna_pq1_... key for the current shell
export EIGNA_API_KEY="$(eigna auth token)"`;

const AUTH_HEADLESS = `# Print the browser URL over SSH or on a headless machine
eigna auth login --no-browser

# Mint a one-time key without launching a local browser
export EIGNA_API_KEY="$(eigna auth token --no-browser)"

# Remove stored credentials from this machine
eigna auth logout`;

const EXAMPLE_REST = `# List the ready models in your organization
eigna models

# Send a signed REST request to api.eigna.ai
eigna api GET /v1/models`;

const EXAMPLE_MCP = `# List tools from https://api.eigna.ai/mcp
eigna mcp list-tools

# Call a hosted MCP tool directly
eigna mcp call list_models

# Run a local stdio MCP bridge for editors and agents
eigna mcp serve`;

const EXAMPLE_ACP = `# Check hosted ACP connectivity and list models
eigna acp status
eigna acp models

# Send a prompt to https://api.eigna.ai/acp
eigna acp prompt "Summarize the latest deployment checklist."

# Expose a local stdio ACP bridge backed by api.eigna.ai/acp
eigna acp serve`;

const EXAMPLE_RUN = `# Single-shot run through the Eigna Rust harness
eigna run "Review the open changes and list the highest risks."

# Interactive session in the current working folder
eigna run`;

const MCP_STDIO_BRIDGE_JSON = `{
  "mcpServers": {
    "eigna": {
      "command": "eigna",
      "args": ["mcp", "serve"]
    }
  }
}`;

const COMMANDS: [command: string, what: string][] = [
  ["eigna auth login", "Start the browser PKCE flow and save a one-time key to ~/.eigna/credentials.json (0600). Add --no-browser over SSH."],
  ["eigna auth token", "Complete the browser flow and print the one-time eigna_pq1_... key to standard output."],
  ["eigna auth status", "Show the signed-in account, active organization and local key status."],
  ["eigna auth logout", "Delete the saved key from ~/.eigna/credentials.json."],
  ["eigna models", "List ready models in your organization."],
  ["eigna api METHOD PATH", "Call any public REST endpoint on https://api.eigna.ai, for example eigna api GET /v1/models."],
  ["eigna mcp list-tools", "List the tools available on https://api.eigna.ai/mcp."],
  ["eigna mcp call TOOL", "Run a hosted MCP tool such as list_models or chat."],
  ["eigna mcp serve", "Start a local stdio MCP bridge that signs upstream requests to https://api.eigna.ai/mcp."],
  ["eigna acp status", "Inspect hosted ACP status, active organization and capabilities on https://api.eigna.ai/acp."],
  ["eigna acp models", "List the models reachable through hosted ACP."],
  ['eigna acp prompt "..."', "Send a prompt over hosted ACP and stream the reply."],
  ["eigna acp serve", "Run a local stdio ACP bridge connected to https://api.eigna.ai/acp."],
  ['eigna run "..."', "Start an interactive or single-shot session with the Eigna Rust harness on eigna-sdk."],
];

export function CliPage() {
  return (
    <>
      <PageHead
        title="Eigna CLI"
        facts={[
          ["Binary", "eigna (Rust)"],
          ["Key prefix", "eigna_pq1_..."],
          ["Covers", "REST, MCP and ACP"],
        ]}
      >
        <p>
          Install one Rust binary to sign in from your browser, mint one-time post-quantum API keys, and call REST,
          hosted MCP and hosted ACP from your terminal.
        </p>
      </PageHead>

      <Section
        id="install"
        title="Install"
        lead={
          <p>
            <Term>eigna</Term> is built on <Term>eigna-sdk</Term> and the Eigna post-quantum protocol. Install a release
            binary with the shell script, or build it from source with Cargo.
          </p>
        }
      >
        <Block>
          <CodeBlock
            title="Install Eigna CLI"
            tabs={[
              { id: "shell", label: "Shell installer", language: "bash", code: INSTALL_SHELL },
              { id: "cargo", label: "Cargo", language: "bash", code: INSTALL_CARGO },
            ]}
          />
        </Block>
        <Note>
          Run <Term>eigna --version</Term> to confirm the install. Saved credentials stay in{" "}
          <Term>~/.eigna/credentials.json</Term> with <Term>0600</Term> permissions.
        </Note>
      </Section>

      <Section
        id="api-keys"
        title="One-time post-quantum API keys"
        lead={
          <p>
            Create a key in Settings and then API keys on <Link href="https://app.eigna.ai" className="link-text">app.eigna.ai</Link>,
            in Eigna Bots Settings, or directly from the terminal with <Term>eigna auth token</Term>.
          </p>
        }
      >
        <Points
          columns={3}
          items={[
            {
              icon: "key",
              title: "Shown once, never stored",
              body: (
                <>
                  Every <Term>eigna_pq1_...</Term> secret is shown one time. Eigna keeps only a SHA-256 digest and the
                  public verification record, and never reads the secret again.
                </>
              ),
            },
            {
              icon: "security",
              title: "Signed per request",
              body: (
                <>
                  Keys use hybrid classical and NIST-standardized post-quantum cryptography. <Term>eigna</Term> and{" "}
                  <Term>eigna-sdk</Term> send replay-safe proof-of-possession signatures so the secret stays off the wire.
                </>
              ),
            },
            {
              icon: "network",
              title: "One key for three rails",
              body: (
                <>
                  The same key authenticates REST on <Term>https://api.eigna.ai/v1</Term>, MCP on{" "}
                  <Term>https://api.eigna.ai/mcp</Term> and ACP on <Term>https://api.eigna.ai/acp</Term>.
                </>
              ),
            },
          ]}
        />
      </Section>

      <Section
        id="sign-in"
        title="Sign in with browser PKCE"
        lead={
          <p>
            Run <Term>eigna auth login</Term> or <Term>eigna auth token</Term> to authorize through{" "}
            <Term>https://app.eigna.ai/oauth/authorize</Term> without copying keys by hand.
          </p>
        }
      >
        <Steps
          steps={[
            {
              title: "Start from the terminal",
              body: (
                <>
                  Run <Term>eigna auth login</Term> or <Term>eigna auth token</Term>. The CLI opens the authorization
                  page on <Term>app.eigna.ai</Term>.
                </>
              ),
            },
            {
              title: "Choose a plan if needed",
              body: "Sign in to your workspace. If your account has no active plan yet, pick one and the browser returns to the approval step on its own.",
            },
            {
              title: "Mint the one-time key",
              body: (
                <>
                  Approve access to mint <Term>eigna_pq1_...</Term>. <Term>auth login</Term> saves it to{" "}
                  <Term>~/.eigna/credentials.json</Term> (<Term>0600</Term>); <Term>auth token</Term> writes it to stdout.
                </>
              ),
            },
          ]}
        />
        <CodeBlock
          title="Authenticate the CLI"
          tabs={[
            { id: "browser", label: "Browser PKCE", language: "bash", code: AUTH_BROWSER },
            { id: "headless", label: "Headless or SSH", language: "bash", code: AUTH_HEADLESS },
          ]}
        />
        <Note>
          In CI or on a server without a browser, create a one-time key in Settings and then API keys on{" "}
          <Link href="https://app.eigna.ai" className="link-text">app.eigna.ai</Link> and export it as{" "}
          <Term>EIGNA_API_KEY</Term>.
        </Note>
      </Section>

      <Section id="commands" title="Command reference">
        <Table
          widths="34% auto"
          columns={["Command", "What it does"]}
          rows={COMMANDS.map(([command, what]) => [<Term key="c">{command}</Term>, what])}
        />
      </Section>

      <Section
        id="examples"
        title="Call REST, MCP, ACP and the harness"
        lead={
          <p>
            Every command reads <Term>EIGNA_API_KEY</Term> first, then <Term>~/.eigna/credentials.json</Term>, and signs
            requests with post-quantum proof of possession over TLS 1.3.
          </p>
        }
      >
        <Block>
          <CodeBlock
            title="CLI examples"
            tabs={[
              { id: "rest", label: "REST API", language: "bash", code: EXAMPLE_REST },
              { id: "mcp", label: "MCP", language: "bash", code: EXAMPLE_MCP },
              { id: "acp", label: "ACP", language: "bash", code: EXAMPLE_ACP },
              { id: "run", label: "Run harness", language: "bash", code: EXAMPLE_RUN },
            ]}
          />
        </Block>
        <Block>
          <CodeBlock title="Editor stdio MCP bridge" language="json" code={MCP_STDIO_BRIDGE_JSON} />
          <Note>
            Point any stdio MCP editor or agent at <Term>eigna mcp serve</Term>. The local bridge connects to{" "}
            <Term>https://api.eigna.ai/mcp</Term> with replay-safe post-quantum signing and no extra configuration.
          </Note>
        </Block>
      </Section>

      <Callout
        icon="code"
        title="Built on eigna-sdk in Rust"
        action={
          <a href="https://github.com/EignaLabs/eigna-cli" target="_blank" rel="noopener" className="btn btn-sm btn-quiet">
            <GitHubMark size={16} />
            <span className="cap">eigna-cli</span>
          </a>
        }
      >
        The CLI and Rust harness live in <Term>EignaLabs/eigna-cli</Term> and share the same client, retries and
        post-quantum signing as the Rust SDK. To embed Eigna in your own service, see the{" "}
        <Link href="/sdks" className="link-text">Official SDKs</Link>.
      </Callout>

      <Onward>
        <OnwardLink href="/architecture/acp">Bots and hosted ACP</OnwardLink>
        <OnwardLink href="/architecture/plugins-mcp">Bots and MCP plugins</OnwardLink>
        <OnwardLink href="/sdks">Official SDKs</OnwardLink>
      </Onward>
    </>
  );
}
