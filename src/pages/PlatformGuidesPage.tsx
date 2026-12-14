import {
  ArrowRight,
  Bot,
  Cloud,
  Cpu,
  Download,
  ExternalLink,
  Layers,
  Monitor,
  ShieldAlert,
  Sparkles,
  Terminal,
} from "lucide-react";
import { normalizePathname } from "@/lib/routes";
import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "@/components/ui/code-block";

interface PlatformGuidesPageProps {
  pathname: string;
  onNavigate: (href: string) => void;
}

const DIRECT_SPECIALIST_CURL = `curl -X POST https://api.eigna.ai/v1/chat/completions \\
  -H "Authorization: Bearer $EIGNA_API_KEY" \\
  -H "X-Eigna-Direct-Specialist: 1" \\
  -H "Content-Type: application/json" \\
  -d '{
    "model": "eigna://org/ORG_ID/model/MODEL_SLUG",
    "messages": [{ "role": "user", "content": "Return tissue class probabilities for patch_0418.png." }]
  }'`;

const MEETING_NOTE_CURL = `curl -X POST https://api.eigna.ai/v1/meetings/notes \\
  -H "Authorization: Bearer $EIGNA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{
    "title": "Q4 architecture review",
    "participants": ["Omar", "Ana"],
    "transcript": "Ship v1 on Monday. Discard meeting audio immediately.",
    "user_notes": "Check billing localization"
  }'`;

const FLAT_BILL_PLANS = [
  {
    tier: "Free Local",
    price: "€0 / mo",
    tokens: "Local AI apps",
    compute: "Your machine (0 Cloud Bots)",
    highlights: "Run Eigna Bots with local AI apps. Hosted Eigna models require a paid plan.",
  },
  {
    tier: "Pro",
    price: "€50 / mo excl. VAT",
    tokens: "€0.00 / token",
    compute: "Individual cloud workspace",
    highlights: "Hosted Eigna models, Cloud Bots, Live Voice, Meeting Notes, Factory, Desktop + Mobile sync.",
  },
  {
    tier: "Enterprise S",
    price: "€350 / mo",
    tokens: "€0.00 / token",
    compute: "Dedicated single-tenant starter",
    highlights: "Team SSO, invites, plugins, and private own-weight specialists.",
  },
  {
    tier: "Enterprise M",
    price: "€1,050 / mo",
    tokens: "€0.00 / token",
    compute: "Dedicated single-tenant team",
    highlights: "Expanded specialist capacity, Cloud Bot microVMs, and multi-workspace policies.",
  },
  {
    tier: "Enterprise L",
    price: "€2,100 / mo",
    tokens: "€0.00 / token",
    compute: "Dedicated single-tenant scale",
    highlights: "High-concurrency specialist throughput and versioned auto-learning.",
  },
  {
    tier: "Enterprise XL Dedicated",
    price: "Custom",
    tokens: "€0.00 / token",
    compute: "Exclusive GPU cluster",
    highlights: "100% single-tenant hardware for regulated or high-throughput workloads.",
  },
];

const SPECIALIST_DOMAINS = [
  {
    domain: "Pathology and Histopathology",
    scope: "Patch inspection, tissue class probabilities, slide triage.",
    boundary: "Decision support only; verbatim scores.",
  },
  {
    domain: "Radiology",
    scope: "Structured imaging review and study comparisons.",
    boundary: "Decision support only; clinician signs out.",
  },
  {
    domain: "Legal",
    scope: "Clause extraction, redlines, and obligation tracking.",
    boundary: "Scoped to tenant documents.",
  },
  {
    domain: "Coding",
    scope: "Private repo analysis, patches, and security audits.",
    boundary: "ACP approvals + Privacy Firewall.",
  },
  {
    domain: "Live Voice and Meeting Notes",
    scope: "Spoken duplex turns (/v1/bots/voice/duplex) and bot-free notes (/v1/meetings/notes).",
    boundary: "Audio deleted immediately; notes segmented by org_id + user_id.",
  },
  {
    domain: "Video and Media",
    scope: "Image synthesis, video generation, and frame edits.",
    boundary: "/v1/images/generations and /v1/videos.",
  },
];

export const PLATFORM_GUIDE_PATHS = new Set([
  "/getting-started",
  "/architecture/specialist-models",
  "/architecture/cloud-bots",
  "/architecture/plans",
]);

export function PlatformGuidesPage({ pathname, onNavigate }: PlatformGuidesPageProps) {
  const path = normalizePathname(pathname);

  if (path === "/architecture/specialist-models") {
    return (
      <div className="space-y-8">
        <header className="space-y-3 border-b border-hairline pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="mineral">Eigna Base</Badge>
            <Badge variant="ice">Voice and Meeting Notes</Badge>
          </div>
          <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">
            Specialist models, Voice, and Meeting Notes
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
            Eigna Base fronts your organization&rsquo;s own-weight specialist models, Live Duplex Voice, and bot-free
            Meeting Notes.
          </p>
        </header>

        <section className="grid gap-3 sm:grid-cols-3">
          {[
            { icon: Sparkles, title: "Always-on router", body: "Active subscriptions start with Eigna Base immediately." },
            { icon: Layers, title: "Any language", body: "Converse naturally while Eigna Base routes domain tasks to specialist weights." },
            { icon: Cpu, title: "Verbatim numbers", body: "Specialist measurements and scores pass through without silent rounding." },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="rounded-[4px] border border-hairline bg-surface p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-ink">
                  <Icon className="h-4 w-4 text-ice-700 dark:text-ice-300" />
                  <span>{item.title}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{item.body}</p>
              </div>
            );
          })}
        </section>

        {/* Visual 4-step Meeting Notes pipeline */}
        <section className="space-y-3">
          <h2 className="text-lg font-normal tracking-tight text-ink">
            Bot-free Meeting Notes (<code className="font-mono text-base">/v1/meetings/notes</code>)
          </h2>
          <div className="grid gap-2.5 sm:grid-cols-4">
            {[
              ["01", "Capture locally", "Records mic + system audio on your computer. No bot joins the call."],
              ["02", "Transcribe", "Cloud transcription merges with your rough notes."],
              ["03", "Discard audio", "Raw audio is deleted immediately (audio_discarded: true)."],
              ["04", "Store text only", "Saved as text scoped to your account and organization."],
            ].map(([step, title, body]) => (
              <div key={step} className="rounded-[4px] border border-hairline bg-surface p-3.5">
                <span className="font-mono text-[11px] text-ink-muted">{step}</span>
                <h3 className="mt-0.5 text-xs font-medium text-ink">{title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{body}</p>
              </div>
            ))}
          </div>
          <CodeBlock title="Create structured meeting notes" language="bash" code={MEETING_NOTE_CURL} />
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-normal tracking-tight text-ink">Supported specialist domains</h2>
          <div className="overflow-x-auto rounded-[4px] border border-hairline bg-surface">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-xs text-ink-muted">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">Domain</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Capabilities</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Boundary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                {SPECIALIST_DOMAINS.map((row) => (
                  <tr key={row.domain}>
                    <td className="px-4 py-2.5 font-medium text-ink whitespace-nowrap">{row.domain}</td>
                    <td className="px-4 py-2.5">{row.scope}</td>
                    <td className="px-4 py-2.5">{row.boundary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-[4px] border border-sand-700/35 bg-sand-50 p-4 dark:border-sand-300/35 dark:bg-sand-300/10">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-4.5 w-4.5 shrink-0 text-sand-700 dark:text-sand-300" />
            <p className="text-xs leading-relaxed text-ink-secondary">
              <strong className="font-medium text-ink">Clinical decision-support boundary.</strong> Pathology,
              radiology, and healthcare models assist clinicians and researchers only. Licensed clinicians make all
              diagnoses. Restricted biomedicine requires organization verification.
            </p>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-normal tracking-tight text-ink">
            Bypass router for benchmarks (<code className="font-mono text-base">X-Eigna-Direct-Specialist: 1</code>)
          </h2>
          <p className="text-xs leading-relaxed text-ink-secondary">
            Include <code className="font-mono text-ink">X-Eigna-Direct-Specialist: 1</code> on{" "}
            <code className="font-mono text-ink">POST /v1/chat/completions</code> to receive raw specialist output
            without the Eigna Base shell.
          </p>
          <CodeBlock title="Direct specialist call" language="bash" code={DIRECT_SPECIALIST_CURL} />
        </section>
      </div>
    );
  }

  if (path === "/architecture/cloud-bots") {
    return (
      <div className="space-y-8">
        <header className="space-y-3 border-b border-hairline pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="ice">1 VM per top-level Bot</Badge>
            <Badge variant="mineral">Local Control and Mobile Sync</Badge>
          </div>
          <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">
            Cloud Bots, Local Control, and Sync
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
            Run Bots on your computer or in dedicated Linux microVMs. Your Bots list stays tied to your account across
            workspaces.
          </p>
        </header>

        {/* Visual VM topology rule */}
        <section className="grid gap-3 sm:grid-cols-3">
          {[
            { count: "1 VM", label: "Top-level Cloud Bot", detail: "Dedicated Linux microVM, browser, terminal, and /workspace." },
            { count: "0 extra", label: "Sub-Bots", detail: "Inherit and share their root parent Bot's exact VM." },
            { count: "0 VMs", label: "Groups", detail: "Coordinate Bots in chat without provisioning a VM." },
          ].map((rule) => (
            <div key={rule.label} className="rounded-[4px] border border-hairline bg-surface p-4">
              <div className="font-mono text-lg font-medium text-ink">{rule.count}</div>
              <div className="mt-0.5 text-xs font-medium text-ink">{rule.label}</div>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{rule.detail}</p>
            </div>
          ))}
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          {[
            {
              icon: Monitor,
              title: "Local Computer screen and cursor control",
              body: "View a live screen stream on macOS, Linux, or Windows with the agent's cursor and selection box. Pause or take over in one click.",
            },
            {
              icon: Cloud,
              title: "Mobile runs two remote modes only",
              body: "iOS and Android connect to Cloud Bots or to your computer over private LAN ACP (:17945). No local VMs run on mobile.",
            },
            {
              icon: Bot,
              title: "Encrypted cross-device sync",
              body: "Threads, notes, and vault records sync as end-to-end encrypted ciphertext. Switching orgs updates company models without hiding your Bots.",
            },
            {
              icon: Terminal,
              title: "Auto-cleanup and local-only cyber",
              body: "Deleting a Cloud Bot destroys its microVM immediately. Verified offensive cybersecurity models run locally only.",
            },
          ].map((card) => {
            const Icon = card.icon;
            return (
              <div key={card.title} className="rounded-[4px] border border-hairline bg-surface p-4">
                <div className="flex items-center gap-2 text-sm font-medium text-ink">
                  <Icon className="h-4 w-4 text-ice-700 dark:text-ice-300" />
                  <span>{card.title}</span>
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{card.body}</p>
              </div>
            );
          })}
        </section>

        <section className="space-y-3">
          <h2 className="text-lg font-normal tracking-tight text-ink">Execution modes compared</h2>
          <div className="overflow-x-auto rounded-[4px] border border-hairline bg-surface">
            <table className="w-full min-w-[580px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-xs text-ink-muted">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">Property</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Local Bot (Desktop)</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Cloud Bot (microVM)</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Mobile Remote</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                <tr>
                  <td className="px-4 py-2.5 font-medium text-ink">Host</td>
                  <td className="px-4 py-2.5">macOS, Windows, Linux</td>
                  <td className="px-4 py-2.5">Dedicated Linux microVM</td>
                  <td className="px-4 py-2.5">Your desktop via ACP :17945</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-ink">Screen</td>
                  <td className="px-4 py-2.5">Live desktop + cursor overlay</td>
                  <td className="px-4 py-2.5">Live VM screen + browser</td>
                  <td className="px-4 py-2.5">Live view + pause/takeover</td>
                </tr>
                <tr>
                  <td className="px-4 py-2.5 font-medium text-ink">Offensive cyber</td>
                  <td className="px-4 py-2.5">Verified orgs only</td>
                  <td className="px-4 py-2.5 font-medium text-oxide-700 dark:text-oxide-300">Blocked</td>
                  <td className="px-4 py-2.5">Not local on phone</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>
      </div>
    );
  }

  if (path === "/architecture/plans") {
    return (
      <div className="space-y-8">
        <header className="space-y-3 border-b border-hairline pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="mineral">€0.00 / token on Eigna models</Badge>
            <Badge variant="default">Dedicated single-tenant GPUs</Badge>
          </div>
          <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">
            Plans and dedicated compute
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
            Flat-Bill EUR plans with no per-token surprises. Manage plans in Eigna Bots (Desktop and Mobile Billing) or
            on app.eigna.ai.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-lg font-normal tracking-tight text-ink">Compare plans</h2>
          <div className="overflow-x-auto rounded-[4px] border border-hairline bg-surface">
            <table className="w-full min-w-[600px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-xs text-ink-muted">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-medium">Plan</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Price</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Tokens</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Compute</th>
                  <th scope="col" className="px-4 py-2.5 font-medium">Includes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                {FLAT_BILL_PLANS.map((plan) => (
                  <tr key={plan.tier}>
                    <td className="px-4 py-2.5 font-medium text-ink whitespace-nowrap">{plan.tier}</td>
                    <td className="px-4 py-2.5 font-mono text-ink whitespace-nowrap">{plan.price}</td>
                    <td className="px-4 py-2.5 font-mono text-mineral-700 dark:text-mineral-300 whitespace-nowrap">
                      {plan.tokens}
                    </td>
                    <td className="px-4 py-2.5 whitespace-nowrap">{plan.compute}</td>
                    <td className="px-4 py-2.5">{plan.highlights}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          {[
            ["100% exclusive GPUs", "Rented dedicated machines belong to one organization only. Never shared across tenants."],
            ["Opt-in serverless only", "Serverless GPU capacity runs only when you explicitly opt in."],
            ["Approved 3-day trials", "Granted by Eigna approval for qualified prospects and investors (never automatic self-serve)."],
            ["Weight exports (Unlimited)", "Experimental local model weight downloads are reserved for Unlimited members only."],
          ].map(([title, body]) => (
            <div key={title} className="rounded-[4px] border border-hairline bg-surface p-4">
              <h3 className="text-sm font-medium text-ink">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{body}</p>
            </div>
          ))}
        </section>
      </div>
    );
  }

  // Default: Getting started (/getting-started)
  return (
    <div className="space-y-8">
      <header className="space-y-3 border-b border-hairline pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="mineral">Quickstart</Badge>
          <Badge variant="default">5-minute setup</Badge>
        </div>
        <h1 className="text-3xl font-light tracking-tight text-ink sm:text-4xl">
          Getting started
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-ink-secondary">
          Configure models and team billing in <code className="font-mono text-ink">app.eigna.ai</code>. Run Bots,
          Factory graphs, Voice, Meeting Notes, and plugins in <strong className="font-medium text-ink">Eigna Bots</strong>.
        </p>
      </header>

      <section className="space-y-3">
        <h2 className="text-lg font-normal tracking-tight text-ink">Set up in 4 steps</h2>
        <div className="space-y-2.5">
          {[
            {
              step: "01",
              title: "Create your workspace on app.eigna.ai",
              body: "Sign in and complete the 3-step onboarding (Scan, Models, Create) to configure specialist models, team invites, and billing.",
              action: { label: "Open app.eigna.ai", href: "https://app.eigna.ai" },
            },
            {
              step: "02",
              title: "Install Eigna Bots Desktop and Mobile",
              body: "Download the native app for macOS, Windows, Linux, iOS, or Android and sign in with the same account.",
              action: { label: "Download at bots.eigna.ai", href: "https://bots.eigna.ai" },
            },
            {
              step: "03",
              title: "Pick a template or open your Orchestrator Bot",
              body: "Open Settings -> Templates for Founder Contacts CRM or Student Study Board, create custom Orchestrators, or open a Bot's Factory tab.",
            },
            {
              step: "04",
              title: "Connect plugins",
              body: "Open Settings -> Plugins to link Google Workspace, GitHub, Slack, Linear, Stripe, 1Password Touch ID, QR channels, or a custom MCP server.",
            },
          ].map((item) => (
            <div key={item.step} className="rounded-[4px] border border-hairline bg-surface p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-[3px] border border-hairline-strong bg-canvas font-mono text-[11px] text-ink">
                    {item.step}
                  </span>
                  <div className="space-y-1">
                    <h3 className="text-sm font-medium text-ink">{item.title}</h3>
                    <p className="text-xs leading-relaxed text-ink-secondary">{item.body}</p>
                  </div>
                </div>
                {item.action ? (
                  <a
                    href={item.action.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full border border-hairline-strong bg-canvas px-3 text-xs font-normal text-ink transition-colors hover:bg-surface-elevated"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>{item.action.label}</span>
                    <ExternalLink className="h-3 w-3" />
                  </a>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-lg font-normal tracking-tight text-ink">Where everything lives</h2>
        <div className="overflow-x-auto rounded-[4px] border border-hairline bg-surface">
          <table className="w-full min-w-[520px] border-collapse text-left text-xs">
            <thead className="border-b border-hairline bg-surface-subtle text-xs text-ink-muted">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">Surface</th>
                <th scope="col" className="px-4 py-2.5 font-medium">URL</th>
                <th scope="col" className="px-4 py-2.5 font-medium">Use it for</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-ink-secondary">
              <tr>
                <td className="px-4 py-2.5 font-medium text-ink whitespace-nowrap">Control plane</td>
                <td className="px-4 py-2.5 font-mono text-ink whitespace-nowrap">https://app.eigna.ai</td>
                <td className="px-4 py-2.5">Onboarding, models, auto-learning, team invites, plugins, billing</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-ink whitespace-nowrap">Eigna Bots</td>
                <td className="px-4 py-2.5 font-mono text-ink whitespace-nowrap">https://bots.eigna.ai</td>
                <td className="px-4 py-2.5">Desktop and Mobile Bots, Factory, Live Voice, Meeting Notes, Cloud VMs</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-ink whitespace-nowrap">Gateway API</td>
                <td className="px-4 py-2.5 font-mono text-ink whitespace-nowrap">https://api.eigna.ai</td>
                <td className="px-4 py-2.5">REST endpoints, Meeting Notes, /v1/ws streams, and POST /mcp</td>
              </tr>
              <tr>
                <td className="px-4 py-2.5 font-medium text-ink whitespace-nowrap">Docs and contracts</td>
                <td className="px-4 py-2.5 font-mono text-ink whitespace-nowrap">https://docs.eigna.ai</td>
                <td className="px-4 py-2.5">Guides, ACP/MCP specs, OpenAPI, AsyncAPI, and .proto downloads</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div className="flex flex-wrap gap-4 border-t border-hairline pt-4 text-xs">
        <button
          type="button"
          onClick={() => onNavigate("/architecture/acp")}
          className="inline-flex items-center gap-1.5 text-ice-700 hover:underline dark:text-ice-300 cursor-pointer"
        >
          Next: Bots and ACP
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate("/architecture/plugins-mcp")}
          className="inline-flex items-center gap-1.5 text-ice-700 hover:underline dark:text-ice-300 cursor-pointer"
        >
          Bots and MCP plugins
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => onNavigate("/sdks")}
          className="inline-flex items-center gap-1.5 text-ice-700 hover:underline dark:text-ice-300 cursor-pointer"
        >
          Official SDKs
          <ArrowRight className="h-3.5 w-3.5" />
        </button>
      </div>
    </div>
  );
}
