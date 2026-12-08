import {
  ArrowRight,
  Bot,
  Cloud,
  Cpu,
  Download,
  ExternalLink,
  Layers,
  Lock,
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
    "model": "eigna://org/acme_01/model/pathology-v1",
    "messages": [
      {
        "role": "user",
        "content": "Return structured tissue classification scores for patch_0418.png."
      }
    ]
  }'`;

const FLAT_BILL_PLANS = [
  {
    tier: "Free Local",
    price: "€0 / mo",
    tokens: "€0.00 / token",
    compute: "Your local computer (offline capable)",
    highlights: "Local Bots, encrypted local workspace, and Eigna Base access on your own hardware.",
  },
  {
    tier: "Pro",
    price: "€50 / mo",
    tokens: "€0.00 / token",
    compute: "Individual cloud workspace",
    highlights: "Cross-device encrypted sync, Eigna Bots Desktop and Mobile, and specialist model access.",
  },
  {
    tier: "Enterprise S",
    price: "€350 / mo",
    tokens: "€0.00 / token",
    compute: "Dedicated single-tenant starter",
    highlights: "Organization control plane, SSO and team invites, plugins, and private own-weight specialists.",
  },
  {
    tier: "Enterprise M",
    price: "€1,050 / mo",
    tokens: "€0.00 / token",
    compute: "Dedicated single-tenant team",
    highlights: "Expanded specialist model capacity, Cloud Bots microVMs, and multi-workspace governance.",
  },
  {
    tier: "Enterprise L",
    price: "€2,100 / mo",
    tokens: "€0.00 / token",
    compute: "Dedicated single-tenant scale",
    highlights: "High-concurrency specialist throughput, versioned auto-learning, and enterprise controls.",
  },
  {
    tier: "Enterprise XL Dedicated",
    price: "Custom",
    tokens: "€0.00 / token",
    compute: "Exclusive dedicated GPU cluster",
    highlights: "100% single-tenant hardware allocation for regulated and high-throughput organizations.",
  },
];

const SPECIALIST_DOMAINS = [
  {
    domain: "Digital Pathology & Histopathology",
    scope: "High-resolution patch inspection, tissue classification, and slide triage workflows.",
    boundary: "Research and clinical decision support only; preserves quantitative outputs verbatim.",
  },
  {
    domain: "Radiology & Medical Imaging",
    scope: "Structured interpretation across diagnostic imaging modalities and study comparisons.",
    boundary: "Decision-support assistance for board-certified clinicians; never an autonomous diagnosis.",
  },
  {
    domain: "Legal Contract Review",
    scope: "Clause extraction, redline analysis, obligation tracking, and internal policy alignment.",
    boundary: "Scoped to organization documents inside sealed tenant boundaries.",
  },
  {
    domain: "Coding & Software Engineering",
    scope: "Private repository analysis, patch generation, verification, and security posture review.",
    boundary: "Pairs with ACP permission prompts and the Privacy Firewall for external harnesses.",
  },
  {
    domain: "Voice & Audio",
    scope: "Low-latency conversational audio, transcription, and multilingual spoken interaction.",
    boundary: "End-to-end encrypted transport over eigna:// with tenant-scoped processing.",
  },
  {
    domain: "Video & Media Generation",
    scope: "Image synthesis, video generation, frame editing, and consented motion workflows.",
    boundary: "Served through /v1/images and /v1/videos contracts on api.eigna.ai.",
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
            <Badge variant="emerald">Always-On Eigna Base</Badge>
            <Badge variant="default">Domain Specialists</Badge>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Specialist Models &amp; Eigna Base Router
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
            Every Eigna workspace includes always-on <strong className="font-semibold text-ink">Eigna Base</strong>{" "}
            from minute zero. Rather than forcing users to manage raw specialist prompts manually,{" "}
            <strong className="font-semibold text-ink">Eigna Base</strong> acts as a multilingual conversational router
            in front of your organization&rsquo;s compact own-weight specialist models.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            How Eigna Base Fronts Specialist Models
          </h2>
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              {
                icon: Sparkles,
                title: "Available from Minute Zero",
                body: "Invited members and newly created workspaces can converse immediately with Eigna Base even before custom specialist training completes.",
              },
              {
                icon: Layers,
                title: "Natural Multilingual Routing",
                body: "Chat naturally in any language. Eigna Base handles follow-ups, clarifications, and formatting while routing domain tasks to the right specialist weights.",
              },
              {
                icon: Cpu,
                title: "Verbatim Measurements",
                body: "Quantitative findings, tissue scores, dimensions, and structured outputs from specialist models are preserved verbatim without silent rounding.",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="rounded-xl border border-hairline bg-surface p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <Icon className="h-4 w-4 text-ice-500" />
                    <span>{item.title}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{item.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Supported Specialist Domains</h2>
          <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
            <table className="w-full min-w-[580px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Domain</th>
                  <th className="px-4 py-3 font-semibold">Capabilities</th>
                  <th className="px-4 py-3 font-semibold">Operational Boundary</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                {SPECIALIST_DOMAINS.map((row) => (
                  <tr key={row.domain}>
                    <td className="px-4 py-3 font-medium text-ink">{row.domain}</td>
                    <td className="px-4 py-3">{row.scope}</td>
                    <td className="px-4 py-3">{row.boundary}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="rounded-2xl border border-amber-500/35 bg-amber-500/8 p-5">
          <div className="flex items-start gap-3">
            <ShieldAlert className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-300" />
            <div className="space-y-1.5">
              <h2 className="text-sm font-semibold text-ink">
                Research &amp; Clinical Decision-Support Boundary
              </h2>
              <p className="text-xs leading-relaxed text-ink-secondary">
                Digital pathology, histopathology, radiology, and healthcare specialist models are designed strictly for{" "}
                <strong className="font-semibold text-ink">research and clinical decision support</strong>. They do not
                act as autonomous medical devices and must never replace independent review, clinical judgment, or final
                diagnosis by board-certified clinicians or pathologists. Restricted clinical biomedicine capabilities
                require explicit organization verification.
              </p>
            </div>
          </div>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            Direct Specialist Bypass for Benchmarks (<code className="font-mono text-lg">X-Eigna-Direct-Specialist</code>)
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            By default, <code className="font-mono text-ink">POST /v1/chat/completions</code> runs through the{" "}
            <strong className="text-ink">Eigna Base</strong> conversational router and annotates responses with{" "}
            <code className="font-mono text-ink">X-Eigna-Router</code> (
            <code className="font-mono text-xs text-ink">eigna-base-shell</code>,{" "}
            <code className="font-mono text-xs text-ink">eigna-base-direct</code>, or{" "}
            <code className="font-mono text-xs text-ink">eigna-base-fallback</code>). When running automated evaluations,
            structured batch pipelines, or direct model benchmarks, include{" "}
            <code className="font-mono text-ink">X-Eigna-Direct-Specialist: 1</code> to bypass the conversational shell
            and receive raw specialist output directly.
          </p>
          <CodeBlock title="Direct Specialist Benchmark Request" language="bash" code={DIRECT_SPECIALIST_CURL} />
          <div className="flex flex-wrap gap-4 text-xs">
            <button
              type="button"
              onClick={() => onNavigate("/security/safety-ablation")}
              className="inline-flex items-center gap-1.5 font-medium text-ice-700 hover:underline dark:text-ice-300 cursor-pointer"
            >
              Read Weight-Space Safety Ablation
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("/api-reference")}
              className="inline-flex items-center gap-1.5 font-medium text-ice-700 hover:underline dark:text-ice-300 cursor-pointer"
            >
              Browse REST API Reference
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (path === "/architecture/cloud-bots") {
    return (
      <div className="space-y-8">
        <header className="space-y-3 border-b border-hairline pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="sky">Isolated MicroVMs</Badge>
            <Badge variant="emerald">Encrypted Sync</Badge>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Cloud Bots &amp; Cross-Device Sync
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
            <strong className="font-semibold text-ink">Eigna Bots</strong> lets your team run Bots locally on your own
            computers for free or as always-available <strong className="font-semibold text-ink">Cloud Bots</strong> in
            dedicated single-Bot Linux microVMs, with zero-knowledge encrypted synchronization across Desktop and Mobile.
          </p>
        </header>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            One Isolated Linux MicroVM per Cloud Bot
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                icon: Cloud,
                title: "Dedicated Runtime Isolation",
                body: "Every Cloud Bot boots its own isolated Linux microVM. No two Cloud Bots share an operating system kernel, memory space, browser profile, or workspace volume.",
              },
              {
                icon: Terminal,
                title: "Interactive Browser, Terminal & /workspace",
                body: "Each Cloud Bot includes an interactive browser, shell terminal, and persistent encrypted /workspace directory that you can inspect and control live from Eigna Bots.",
              },
              {
                icon: Bot,
                title: "Automatic Cleanup on Deletion",
                body: "Deleting a Cloud Bot immediately stops its microVM, destroys its dedicated workspace environment, and revokes runtime tokens with zero orphaned compute.",
              },
              {
                icon: Lock,
                title: "Fail-Closed Local-Only Enforcement",
                body: "Authorized offensive cybersecurity models are enforced fail-closed as local-only. Cloud Bot provisioning blocks offensive cybersecurity workloads from running in cloud microVMs.",
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div key={card.title} className="rounded-xl border border-hairline bg-surface p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                    <Icon className="h-4 w-4 text-ice-500" />
                    <span>{card.title}</span>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{card.body}</p>
                </div>
              );
            })}
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            Local Bots vs. Cloud Bots
          </h2>
          <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
            <table className="w-full min-w-[580px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Property</th>
                  <th className="px-4 py-3 font-semibold">Local Bot (Your Device)</th>
                  <th className="px-4 py-3 font-semibold">Cloud Bot (Managed MicroVM)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Execution Host</td>
                  <td className="px-4 py-3">Runs directly on your macOS, Windows, or Linux machine</td>
                  <td className="px-4 py-3">Dedicated single-Bot Linux microVM</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Workspace Access</td>
                  <td className="px-4 py-3">Scoped local folders governed by ACP permission gates</td>
                  <td className="px-4 py-3">Encrypted /workspace directory, browser, and live terminal</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Offline Capability</td>
                  <td className="px-4 py-3">Works offline with locally encrypted workspace storage</td>
                  <td className="px-4 py-3">Always reachable from Desktop and Mobile when online</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Deletion Behavior</td>
                  <td className="px-4 py-3">Removes Bot configuration while preserving local user files</td>
                  <td className="px-4 py-3">Terminates microVM and purges workspace automatically</td>
                </tr>
                <tr>
                  <td className="px-4 py-3 font-medium text-ink">Offensive Cybersecurity Models</td>
                  <td className="px-4 py-3">Allowed for verified organizations (local-only policy)</td>
                  <td className="px-4 py-3 font-medium text-rose-600 dark:text-rose-400">Blocked fail-closed</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            Zero-Knowledge Encrypted Sync Across Desktop &amp; Mobile
          </h2>
          <p className="text-sm leading-relaxed text-ink-secondary">
            Conversation threads, workspace notes, and vault artifacts synchronize seamlessly across{" "}
            <strong className="text-ink">Eigna Bots Desktop</strong> and <strong className="text-ink">Mobile</strong>{" "}
            using client-encrypted <code className="font-mono text-ink">eigna-envelope-v1</code> payloads. Decryption
            keys stay strictly on authorized devices behind WebAuthn Passkey verification, so sync relays transport
            opaque ciphertext only. Every local Bot also displays its host device identity so you always know which
            machine is executing a task.
          </p>
          <button
            type="button"
            onClick={() => onNavigate("/security/zero-knowledge-vault")}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-ice-700 hover:underline dark:text-ice-300 cursor-pointer"
          >
            Inspect Zero-Knowledge Client Vaults
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </section>
      </div>
    );
  }

  if (path === "/architecture/plans") {
    return (
      <div className="space-y-8">
        <header className="space-y-3 border-b border-hairline pb-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="emerald">€0.00 / token on Eigna Models</Badge>
            <Badge variant="default">Dedicated Single-Tenant Compute</Badge>
          </div>
          <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Plans, Dedicated Compute &amp; Model Ownership
          </h1>
          <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
            Eigna replaces unpredictable per-token billing with transparent{" "}
            <strong className="font-semibold text-ink">Flat-Bill EUR subscriptions</strong>. All inference on your
            organization&rsquo;s Eigna models runs at <strong className="font-semibold text-ink">€0.00/token</strong>,
            backed by exclusive single-tenant GPUs and compact own-weight specialist models.
          </p>
        </header>

        <section className="space-y-3">
          <h2 className="text-xl font-semibold tracking-tight text-ink">Flat-Bill EUR Subscription Tiers</h2>
          <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
            <table className="w-full min-w-[620px] border-collapse text-left text-xs">
              <thead className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-wider text-ink-muted">
                <tr>
                  <th className="px-4 py-3 font-semibold">Plan</th>
                  <th className="px-4 py-3 font-semibold">Subscription</th>
                  <th className="px-4 py-3 font-semibold">Eigna Model Tokens</th>
                  <th className="px-4 py-3 font-semibold">Compute Allocation</th>
                  <th className="px-4 py-3 font-semibold">Included Scope</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-hairline text-ink-secondary">
                {FLAT_BILL_PLANS.map((plan) => (
                  <tr key={plan.tier}>
                    <td className="px-4 py-3 font-semibold text-ink whitespace-nowrap">{plan.tier}</td>
                    <td className="px-4 py-3 font-mono text-ink whitespace-nowrap">{plan.price}</td>
                    <td className="px-4 py-3 font-mono text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
                      {plan.tokens}
                    </td>
                    <td className="px-4 py-3">{plan.compute}</td>
                    <td className="px-4 py-3">{plan.highlights}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-ink-muted">
            Billing and workspace subscriptions are managed from{" "}
            <a
              href="https://app.eigna.ai"
              target="_blank"
              rel="noreferrer"
              className="font-mono text-ice-700 hover:underline dark:text-ice-300"
            >
              app.eigna.ai
            </a>{" "}
            under Billing.
          </p>
        </section>

        <section className="space-y-4">
          <h2 className="text-xl font-semibold tracking-tight text-ink">
            Dedicated Single-Tenant GPUs &amp; Model Custody
          </h2>
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              {
                title: "100% Exclusive Dedicated GPUs",
                body: "When an organization provisions a dedicated GPU machine through Eigna, that machine belongs exclusively to that single organization. It never hosts or serves another tenant's models.",
              },
              {
                title: "Opt-In Serverless Only",
                body: "Scale-to-zero serverless GPU capacity is used only when a workspace explicitly opts in and does not require dedicated single-tenant hardware allocation.",
              },
              {
                title: "Compact Own-Weight Specialists",
                body: "Standard client specialists are trained as compact standalone weights owned by your workspace and updated across versioned releases rather than brittle prompt dumps.",
              },
              {
                title: "Experimental Local Weight Downloads (Unlimited)",
                body: "Exporting trained model weights for self-hosted local execution is an experimental feature reserved exclusively for Unlimited members. Per-download weight checkouts are disabled.",
              },
            ].map((card) => (
              <div key={card.title} className="rounded-xl border border-hairline bg-surface p-4">
                <h3 className="text-sm font-semibold text-ink">{card.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{card.body}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="flex flex-wrap gap-4 text-xs">
          <button
            type="button"
            onClick={() => onNavigate("/security/safety-ablation")}
            className="inline-flex items-center gap-1.5 font-medium text-ice-700 hover:underline dark:text-ice-300 cursor-pointer"
          >
            Read Weight-Space Safety Ablation
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onNavigate("/getting-started")}
            className="inline-flex items-center gap-1.5 font-medium text-ice-700 hover:underline dark:text-ice-300 cursor-pointer"
          >
            Go to Getting Started
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // Default: Getting Started (/getting-started)
  return (
    <div className="space-y-8">
      <header className="space-y-3 border-b border-hairline pb-6">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="emerald">Quickstart</Badge>
          <Badge variant="default">Workspace Onboarding</Badge>
        </div>
        <h1 className="text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
          Getting Started with Eigna
        </h1>
        <p className="max-w-3xl text-base leading-relaxed text-ink-secondary">
          Start working with your organization&rsquo;s private models and autonomous{" "}
          <strong className="font-semibold text-ink">Bots</strong> in minutes. Management happens in the{" "}
          <code className="font-mono text-sm text-ink">app.eigna.ai</code> control plane, while all chat, Bots,
          voice, media generation, and workspace execution live natively in{" "}
          <strong className="font-semibold text-ink">Eigna Bots</strong>.
        </p>
      </header>

      <section className="space-y-4">
        <h2 className="text-xl font-semibold tracking-tight text-ink">Four Steps to Your First Session</h2>
        <div className="space-y-3">
          {[
            {
              step: "01",
              title: "Accept Your Organization Invite & Sign In via SSO",
              body: "Open the invitation link sent by your organization administrator and sign in through your configured SSO provider on app.eigna.ai. The web control plane manages onboarding, models, auto-learning datasets, team invites, plugins, usage, settings, and billing.",
              action: { label: "Open app.eigna.ai", href: "https://app.eigna.ai", external: true },
            },
            {
              step: "02",
              title: "Download & Sign Into Eigna Bots (Desktop & Mobile)",
              body: "Install the native Eigna Bots application on macOS, Windows, Linux, or Mobile from bots.eigna.ai, then authenticate with the same organization account. All interactive chats, Bots, Groups, voice turns, media generation, and Cloud Bot VMs run inside Eigna Bots.",
              action: { label: "Download at bots.eigna.ai", href: "https://bots.eigna.ai", external: true },
            },
            {
              step: "03",
              title: "Switch Workspaces Cleanly",
              body: "If you belong to more than one organization, use the workspace switcher in app.eigna.ai or Eigna Bots to move between workspaces. Cryptographic keys, zero-knowledge vaults, models, and plugins remain strictly isolated per workspace.",
            },
            {
              step: "04",
              title: "Start with Your Built-In Orchestrator Bot",
              body: "Every workspace ships with an immutable Orchestrator Bot backed by always-on Eigna Base. It cannot be accidentally deleted, knows your workspace's available specialist models, routes domain tasks automatically, and helps create new Bots by reusing existing models or initiating new specialists.",
            },
          ].map((item) => (
            <div key={item.step} className="rounded-2xl border border-hairline bg-surface p-5">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex items-start gap-3.5">
                  <span className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-hairline-strong bg-surface-subtle font-mono text-xs font-semibold text-ink">
                    {item.step}
                  </span>
                  <div className="space-y-1.5">
                    <h3 className="text-[15px] font-semibold text-ink">{item.title}</h3>
                    <p className="text-xs leading-relaxed text-ink-secondary">{item.body}</p>
                  </div>
                </div>
                {item.action ? (
                  <a
                    href={item.action.href}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border border-hairline-strong bg-surface-subtle px-3 text-xs font-medium text-ink transition-colors hover:bg-surface-elevated"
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
        <h2 className="text-xl font-semibold tracking-tight text-ink">Where Everything Lives</h2>
        <div className="overflow-x-auto rounded-xl border border-hairline bg-surface">
          <table className="w-full min-w-[560px] border-collapse text-left text-xs">
            <thead className="border-b border-hairline bg-surface-subtle text-[11px] uppercase tracking-wider text-ink-muted">
              <tr>
                <th className="px-4 py-3 font-semibold">Surface</th>
                <th className="px-4 py-3 font-semibold">URL</th>
                <th className="px-4 py-3 font-semibold">Primary Role</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-hairline text-ink-secondary">
              <tr>
                <td className="px-4 py-3 font-medium text-ink">Company Control Plane</td>
                <td className="px-4 py-3 font-mono text-ink">https://app.eigna.ai</td>
                <td className="px-4 py-3">Onboarding, specialist models, auto-learning, team invites, plugins, usage, billing</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-ink">Eigna Bots App</td>
                <td className="px-4 py-3 font-mono text-ink">https://bots.eigna.ai</td>
                <td className="px-4 py-3">Desktop (macOS, Windows, Linux) &amp; Mobile chat, Bots, Groups, voice, media, Cloud Bot VMs</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-ink">Public Gateway API</td>
                <td className="px-4 py-3 font-mono text-ink">https://api.eigna.ai</td>
                <td className="px-4 py-3">REST endpoints, WebSockets (/v1/ws), Protobuf contracts, and MCP plugin side-port</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="space-y-3">
        <h2 className="text-xl font-semibold tracking-tight text-ink">Next Guides</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            {
              title: "Specialist Models & Eigna Base",
              desc: "Conversational routing, verbatim specialist outputs, and X-Eigna-Direct-Specialist.",
              href: "/architecture/specialist-models",
            },
            {
              title: "Cloud Bots & Device Sync",
              desc: "Dedicated Linux microVMs, auto-cleanup, and encrypted Desktop/Mobile sync.",
              href: "/architecture/cloud-bots",
            },
            {
              title: "Plans & Safety Ablation",
              desc: "Flat-bill EUR tiers (€0.00/token) and mandatory weight-space safety guarantees.",
              href: "/architecture/plans",
            },
          ].map((item) => (
            <button
              key={item.href}
              type="button"
              onClick={() => onNavigate(item.href)}
              className="group flex flex-col items-start gap-1.5 rounded-xl border border-hairline bg-surface p-4 text-left transition-colors hover:border-hairline-strong cursor-pointer"
            >
              <div className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                <span>{item.title}</span>
                <ArrowRight className="h-3.5 w-3.5 text-ink-muted transition-transform group-hover:translate-x-0.5 group-hover:text-ink" />
              </div>
              <p className="text-xs leading-relaxed text-ink-secondary">{item.desc}</p>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
}
