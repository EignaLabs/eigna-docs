import { Block, Callout, Note, Onward, OnwardLink, PageHead, Points, Section, Steps, Table, Term } from "@/components/docs/blocks";
import { CodeBlock } from "@/components/ui/code-block";
import { Link } from "@/lib/router";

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

const PLANS: [tier: string, price: string, tokens: string, compute: string, includes: string][] = [
  ["Free Local", "€0 a month", "Local AI apps", "Your machine, no Cloud Bots", "Eigna Bots with your local AI apps. Hosted Eigna models need a paid plan."],
  ["Pro", "€50 a month", "€0.00 per token", "A cloud workspace of your own", "Hosted Eigna models, Cloud Bots, live voice, meeting notes, Factory, sync between desktop and phone."],
  ["Enterprise S", "€350 a month", "€0.00 per token", "Dedicated, for one organization", "Single sign-on for teams, invites, plugins and your own specialist models."],
  ["Enterprise M", "€1,050 a month", "€0.00 per token", "Dedicated, for a team", "More room for specialists, Cloud Bot microVMs and policies for several workspaces."],
  ["Enterprise L", "€2,590 a month", "€0.00 per token", "Dedicated, at scale", "Many specialist requests at once and versioned auto-learning."],
  ["Enterprise XL Dedicated", "On request", "€0.00 per token", "A GPU cluster of your own", "Hardware for one organization only, for regulated work or high throughput."],
];

export const PLATFORM_GUIDE_PATHS = new Set([
  "/getting-started",
  "/architecture/specialist-models",
  "/architecture/cloud-bots",
  "/architecture/plans",
]);

export function PlatformGuidesPage({ pathname }: { pathname: string }) {
  if (pathname === "/architecture/specialist-models") return <SpecialistsPage />;
  if (pathname === "/architecture/cloud-bots") return <CloudBotsPage />;
  if (pathname === "/architecture/plans") return <PlansPage />;
  return <GettingStartedPage />;
}

function SpecialistsPage() {
  return (
    <>
      <PageHead title="Specialist models, voice and meeting notes">
        <p>Eigna Base is the front door to the specialist models of your organization, to live voice, and to meeting notes without a bot in the call.</p>
      </PageHead>

      <Section id="eigna-base" title="What Eigna Base does">
        <Points
          columns={3}
          items={[
            { icon: "loop", title: "Always there", body: "Every active subscription starts with Eigna Base, right away." },
            { icon: "worldwide", title: "In your language", body: "You talk as you like. Eigna Base hands the work to the specialist that knows it." },
            { icon: "results", title: "Numbers as they are", body: "Measurements and scores of a specialist pass through without being rounded." },
          ]}
        />
      </Section>

      <Section id="meeting-notes" title="Meeting notes without a bot in the call" lead={<p>The route is <Term>/v1/meetings/notes</Term>.</p>}>
        <Steps
          columns={4}
          steps={[
            { title: "Record on your computer", body: "Microphone and system audio are captured locally. No bot joins the call." },
            { title: "Transcribe", body: "The transcript is joined with the notes you took yourself." },
            { title: "Delete the audio", body: <>The recording is deleted at once (<Term>audio_discarded: true</Term>).</> },
            { title: "Keep the text", body: "Only text is stored, for your account and your organization." },
          ]}
        />
        <CodeBlock title="Create a meeting note" language="bash" code={MEETING_NOTE_CURL} />
      </Section>

      <Section id="domains" title="Specialist domains">
        <Table
          columns={["Domain", "What it does", "Where it stops"]}
          rows={[
            ["Pathology and histopathology", "Looks at patches, gives tissue class probabilities, sorts slides.", "Decision support only, scores as measured."],
            ["Radiology", "Structured review of images and comparison of studies.", "Decision support only, a clinician signs."],
            ["Legal", "Finds clauses, redlines, tracks obligations.", "Works on the documents of your organization only."],
            ["Coding", "Reads private repositories, writes patches, checks security.", "Asks for approval over ACP, behind the privacy firewall."],
            ["Live voice and meeting notes", <>Spoken turns on <Term>/v1/bots/voice/duplex</Term> and notes on <Term>/v1/meetings/notes</Term>.</>, <>Audio is deleted at once. Notes are kept apart by <Term>org_id</Term> and <Term>user_id</Term>.</>],
            ["Video and media", "Creates images and video, edits frames.", <><Term>/v1/images/generations</Term> and <Term>/v1/videos</Term>.</>],
          ]}
        />
        <Callout icon="alert" title="Support for clinicians, never a diagnosis">
          Pathology, radiology and healthcare models assist clinicians and researchers. A licensed clinician makes every
          diagnosis. Restricted biomedicine needs a verified organization.
        </Callout>
      </Section>

      <Section
        id="direct-call"
        title="Call a specialist directly"
        lead={
          <p>
            For a benchmark you may want the raw answer of a specialist, without Eigna Base in front. Send the header{" "}
            <Term>X-Eigna-Direct-Specialist: 1</Term> with <Term>POST /v1/chat/completions</Term>.
          </p>
        }
      >
        <Block>
          <CodeBlock title="A direct call" language="bash" code={DIRECT_SPECIALIST_CURL} />
        </Block>
      </Section>
    </>
  );
}

function CloudBotsPage() {
  return (
    <>
      <PageHead title="Cloud Bots, local control and sync">
        <p>Run Bots on your computer or in a Linux microVM of their own. Your list of Bots stays with your account in every workspace.</p>
      </PageHead>

      <Section id="vm-rule" title="Who gets a machine">
        <Points
          columns={3}
          items={[
            { figure: "1 VM", title: "For every top-level Cloud Bot", body: <>A Linux microVM of its own with a browser, a terminal and <Term>/workspace</Term>.</> },
            { figure: "0 extra", title: "For Sub-Bots", body: "They share the VM of the Bot they belong to." },
            { figure: "0 VMs", title: "For Groups", body: "A Group brings Bots together in a chat and needs no machine." },
          ]}
        />
      </Section>

      <Section id="control" title="Control and sync">
        <Points
          items={[
            { icon: "system", title: "See and control your computer", body: "A live picture of your screen on macOS, Linux or Windows, with the cursor and the selection of the agent. Pause it or take over with one click." },
            { icon: "cloud", title: "Two modes on the phone", body: <>iOS and Android connect to Cloud Bots, or to your computer over your private network (ACP on <Term>:17945</Term>). Nothing runs in a VM on the phone.</> },
            { icon: "lock", title: "Encrypted between devices", body: "Threads, notes and vault records sync as end-to-end encrypted text. Changing the organization changes the company models, and your Bots stay." },
            { icon: "terminal", title: "Cleaned up, and kept local", body: "Deleting a Cloud Bot destroys its microVM at once. Offensive cybersecurity models, for verified organizations, run locally only." },
          ]}
        />
      </Section>

      <Section id="modes" title="The three modes compared">
        <Table
          columns={["Property", "On your desktop", "In the cloud", "From your phone"]}
          rows={[
            ["Runs on", "macOS, Windows, Linux", "A dedicated Linux microVM", <>Your desktop, over ACP <Term>:17945</Term></>],
            ["Screen", "Live desktop with a cursor overlay", "Live VM screen and browser", "Live view, pause and take over"],
            ["Offensive cybersecurity", "Verified organizations only", <span key="b" className="text-oxide">Blocked</span>, "Not on the phone itself"],
          ]}
        />
      </Section>

      <Onward>
        <OnwardLink href="/architecture/acp">Connect over ACP</OnwardLink>
        <OnwardLink href="/architecture/plans">See the plans</OnwardLink>
      </Onward>
    </>
  );
}

function PlansPage() {
  return (
    <>
      <PageHead title="Plans and dedicated compute">
        <p>Flat plans in EUR, with no price per token on Eigna models. You manage your plan under Billing in Eigna Bots, or on app.eigna.ai.</p>
      </PageHead>

      <Section id="compare" title="Compare the plans">
        <Table
          widths="19% 19% 13% 19% auto"
          columns={["Plan", "Price", "Tokens", "Compute", "Includes"]}
          rows={PLANS.map(([tier, price, tokens, compute, includes]) => [tier.replace(/ (S|M|L|XL)\b/, "\u00a0$1"), <span key="p" className="text-ink">{price}</span>, tokens, compute, includes])}
        />
        <Note>Paid plans exclude VAT. Current prices and add-ons are on <Link href="https://bots.eigna.ai/pricing" className="link-text">bots.eigna.ai/pricing</Link>.</Note>
      </Section>

      <Section id="compute-rules" title="How compute is handled">
        <Points
          items={[
            { icon: "gpu", title: "GPUs for one organization", body: "A dedicated machine belongs to one organization and is never shared with another." },
            { icon: "cloud", title: "Serverless only if you say so", body: "Serverless GPU capacity runs only after you switch it on." },
            { icon: "gate", title: "Three days free on Pro", body: "Your first Pro subscription starts with a three-day free trial. You need a card to begin." },
            { icon: "import", title: "Taking the weights home", body: "Downloading model weights is experimental and open to Unlimited members only." },
          ]}
        />
      </Section>
    </>
  );
}

function GettingStartedPage() {
  return (
    <>
      <PageHead title="Getting started" facts={[["You need", "An Eigna account"], ["It takes", "About five minutes"], ["You end up with", "A workspace and your first Bot"]]}>
        <p>Models, team and billing live in app.eigna.ai. Bots, Factory graphs, voice, meeting notes and plugins live in Eigna Bots.</p>
      </PageHead>

      <Section id="set-up" title="Set up in five steps">
        <Steps
          columns={1}
          steps={[
            {
              title: "Create your workspace on app.eigna.ai",
              body: "Sign in and go through the three screens (Scan, Models, Create) to choose specialist models, invite your team and set up billing.",
              action: { label: "Open app.eigna.ai", href: "https://app.eigna.ai" },
            },
            {
              title: "Install Eigna Bots on desktop and phone",
              body: "Download the app for macOS, Windows, Linux, iOS or Android and sign in with the same account.",
              action: { label: "Download Eigna Bots", href: "https://bots.eigna.ai" },
            },
            {
              title: "Pick a template or open your Orchestrator Bot",
              body: "In Settings, open Templates for the Founder Contacts CRM or the Student Study Board. Or create your own orchestrator, or open the Factory tab of a Bot.",
            },
            {
              title: "Connect plugins",
              body: "In Settings, open Plugins to link Google Workspace, GitHub, Slack, Linear, Stripe, 1Password with Touch ID, a QR channel or your own MCP server.",
            },
            {
              title: "Create a one-time post-quantum API key",
              body: (
                <>
                  For scripts, editors or SDKs, open Settings and then API keys on app.eigna.ai or in Eigna Bots to
                  create a one-time <Term>eigna_pq1_...</Term> key, or run <Term>eigna auth token</Term> from the{" "}
                  <Link href="/cli" className="link-text">Eigna CLI</Link>. The same key works for REST, MCP and ACP.
                </>
              ),
              action: { label: "Read the CLI guide", href: "/cli" },
            },
          ]}
        />
      </Section>

      <Section id="where" title="Where everything lives">
        <Table
          widths="24% 22% auto"
          columns={["Place", "Address", "What you do there"]}
          rows={[
            ["Control plane", <Link key="a" href="https://app.eigna.ai" className="link-text">app.eigna.ai</Link>, "Onboarding, models, auto-learning, team invites, API keys, plugins, billing"],
            ["Eigna Bots", <Link key="a" href="https://bots.eigna.ai" className="link-text">bots.eigna.ai</Link>, "Bots on desktop and phone, Factory, live voice, meeting notes, cloud VMs"],
            ["Eigna CLI", <Link key="a" href="/cli" className="link-text">eigna</Link>, "Browser PKCE login, one-time post-quantum keys, REST, MCP, ACP and Rust harness"],
            ["Gateway API", "api.eigna.ai", "REST endpoints, meeting notes, streams on /v1/ws, POST /mcp and POST /acp"],
            ["Docs and contracts", "docs.eigna.ai", "Guides, CLI, ACP and MCP, OpenAPI, AsyncAPI and .proto downloads"],
          ]}
        />
      </Section>

      <Onward>
        <OnwardLink href="/cli">Install the Eigna CLI</OnwardLink>
        <OnwardLink href="/architecture/acp">Connect a script to a Bot</OnwardLink>
        <OnwardLink href="/architecture/plugins-mcp">Connect plugins</OnwardLink>
        <OnwardLink href="/sdks">Call the API with an SDK</OnwardLink>
      </Onward>
    </>
  );
}
