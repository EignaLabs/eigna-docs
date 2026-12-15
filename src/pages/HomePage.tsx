import type { ReactNode } from "react";
import { Doors, RisingTitle, Table, Term } from "@/components/docs/blocks";
import { FigureArchitecture } from "@/components/figures/FigureArchitecture";
import { Arrow, Icon } from "@/components/icons/Icon";
import { useOpenSearch } from "@/components/layout/search-context";
import { useShortcut } from "@/components/layout/TopNav";
import { FigureStage } from "@/components/three/FigureStage";
import { CodeBlock } from "@/components/ui/code-block";
import { outline } from "@/lib/outline";
import { Link } from "@/lib/router";
import { cn } from "@/lib/utils";

const FIRST_CALL = {
  curl: `# Your organization's models, with the key from app.eigna.ai
curl https://api.eigna.ai/v1/models \\
  -H "Authorization: Bearer $EIGNA_API_KEY"`,
  typescript: `import { EignaClient } from "@eigna/sdk";

const client = new EignaClient({
  baseUrl: "https://api.eigna.ai",
  apiKey: process.env.EIGNA_API_KEY,
});

const models = await client.operations.listModels();
console.log(models);`,
  python: `import os
from eigna_sdk import EignaClient

client = EignaClient(
    base_url="https://api.eigna.ai",
    api_key=os.environ.get("EIGNA_API_KEY"),
)

print(client.operations.list_models())`,
  rust: `use eigna_sdk::{EignaClient, EignaClientConfig, OperationCallParams};

#[tokio::main]
async fn main() -> Result<(), Box<dyn std::error::Error>> {
    let client = EignaClient::new(EignaClientConfig {
        bearer_token: Some(std::env::var("EIGNA_API_KEY")?),
        ..Default::default()
    });

    let models = client
        .operations()
        .list_models(OperationCallParams::default())
        .await?;
    println!("{models}");
    Ok(())
}`,
};

function HomeSection({ id, title, lead, children, narrow }: { id: string; title: string; lead?: ReactNode; children: ReactNode; narrow?: boolean }) {
  return (
    <section id={id} data-section={title} className="mt-[clamp(96px,10.5vw,176px)]">
      <div className="mx-auto max-w-[44em] text-center" data-reveal="">
        <h2 className="t-h1">{title}</h2>
        {lead ? <p className="t-lead mx-auto mt-5 max-w-[34em]">{lead}</p> : null}
      </div>
      <div className={cn("mx-auto", narrow ? "max-w-[920px]" : "max-w-[1240px]")}>{children}</div>
    </section>
  );
}

export function HomePage() {
  const openSearch = useOpenSearch();
  const shortcut = useShortcut("K");
  return (
    <div className="shell">
      <header
        data-page-head=""
        className="mx-auto grid max-w-[1240px] items-center gap-y-2 pt-[clamp(4px,1.6vw,24px)] lg:grid-cols-[minmax(0,1fr)_minmax(0,0.9fr)] lg:gap-x-[clamp(40px,5vw,88px)]"
      >
        <div>
          <RisingTitle text="Build on Eigna." delay={160} className="t-display" />
          <p className="appear t-lead mt-6 max-w-[29em]" style={{ ["--d" as string]: "460ms" }}>
            Guides, the full API reference and SDKs for your own models and Bots, in Rust, TypeScript and Python.
          </p>
          <div className="appear mt-9 w-full max-w-[560px]" style={{ ["--d" as string]: "560ms" }}>
            <button
              type="button"
              onClick={openSearch}
              className="group flex h-16 w-full items-center gap-4 rounded-[20px] border-0 bg-fill-2 pr-4 pl-6 text-left text-[17px] font-light text-soft transition-colors duration-300 hover:bg-[color-mix(in_srgb,var(--ink)_12%,transparent)] hover:text-ink"
            >
              <Icon name="search" size={21} />
              <span className="cap-line flex-1">Search, or ask a question</span>
              <span className="cap text-[13px] text-faint max-sm:hidden pointer-coarse:hidden">{shortcut}</span>
            </button>
          </div>
          <nav aria-label="Quick ways in" data-index="skip" className="appear mt-7 flex flex-wrap gap-x-4 gap-y-3 text-[15px] sm:gap-x-9 sm:text-[15.5px]" style={{ ["--d" as string]: "660ms" }}>
            {(
              [
                ["Getting started", "/getting-started"],
                ["REST API", "/api-reference"],
                ["SDKs", "/sdks"],
              ] as const
            ).map(([label, href]) => (
              <Link key={href} href={href} className="group inline-flex items-center gap-2.5 text-soft transition-colors duration-200 hover:text-ink">
                <span className="cap">{label}</span>
                <Arrow />
              </Link>
            ))}
          </nav>
        </div>
        <FigureStage className="h-[clamp(220px,30vh,300px)] w-full max-lg:order-first lg:h-[clamp(380px,52vh,540px)]" />
      </header>

      <HomeSection id="start" title="Where do you want to start?">
        <Doors
          items={[
            { icon: "gate", title: "Set everything up", body: "Create a workspace, install Eigna Bots and pick a template.", href: "/getting-started" },
            { icon: "bot", title: "Talk to your Bots from code", body: "Connect scripts, local AI apps or your phone over ACP.", href: "/architecture/acp" },
            { icon: "plugin", title: "Connect your tools", body: "OAuth apps, QR channels, 1Password and your own MCP servers.", href: "/architecture/plugins-mcp" },
            { icon: "expert", title: "Use specialist models", body: "How Eigna Base routes the work, live voice and meeting notes.", href: "/architecture/specialist-models" },
            { icon: "cloud", title: "Run Bots in the cloud", body: "One microVM for each Bot, and control of your own screen.", href: "/architecture/cloud-bots" },
            { icon: "gpu", title: "Choose your compute", body: "Flat plans, dedicated GPUs and no price per token on Eigna models.", href: "/architecture/plans" },
          ]}
        />
      </HomeSection>

      <HomeSection id="first-call" title="Your first call" lead="List the models of your organization. The language you pick stays with you through the docs." narrow>
        <div className="mt-11" data-reveal="">
          <CodeBlock
            title="List your models"
            languages
            tabs={[
              { id: "curl", label: "cURL", language: "bash", code: FIRST_CALL.curl },
              { id: "typescript", label: "TypeScript", language: "ts", code: FIRST_CALL.typescript },
              { id: "python", label: "Python", language: "python", code: FIRST_CALL.python },
              { id: "rust", label: "Rust", language: "rust", code: FIRST_CALL.rust },
            ]}
          />
        </div>
      </HomeSection>

      <HomeSection id="architecture" title="Three rails, kept apart" lead="Models, Bots and outside plugins each have a way of their own. Keys never cross.">
        <FigureArchitecture />
      </HomeSection>

      <HomeSection id="security" title="Private by construction">
        <Doors
          columns={2}
          items={[
            { icon: "security", title: "Post-quantum security", body: "Two kinds of cryptography on every session, so one can fall and the other still holds.", href: "/security/post-quantum" },
            { icon: "lock", title: "Zero-knowledge vaults", body: "Your device holds the keys behind a passkey. Eigna stores ciphertext only.", href: "/security/zero-knowledge-vault" },
            { icon: "filter", title: "Privacy firewall", body: "Secrets are masked before a turn leaves for an outside app.", href: "/security/privacy-firewall" },
            { icon: "policy", title: "Safety ablation", body: "Dangerous capabilities are removed from the weights, not only forbidden.", href: "/security/safety-ablation" },
          ]}
        />
      </HomeSection>

      <HomeSection id="contracts" title="Every contract, as a file" lead="The reference is built from these files. So can yours be." narrow>
        <Table
          className="mt-12"
          widths="38% 42% auto"
          columns={["Contract", "Covers", "File"]}
          rows={[
            [<Link key="l" href="/api-reference" className="link-line pb-0.5">OpenAPI 3.1</Link>, `${outline.stats.operations} endpoints, ${outline.stats.schemas} schemas`, <a key="d" href="/contracts/eigna-public-rest.openapi.json" download className="link-text">Download</a>],
            [<Link key="l" href="/websockets" className="link-line pb-0.5">AsyncAPI 3.0</Link>, `${outline.stats.channels} realtime channels`, <a key="d" href="/contracts/eigna-realtime.asyncapi.json" download className="link-text">Download</a>],
            [<Link key="l" href="/protobuf" className="link-line pb-0.5">Protobuf, compiled</Link>, `${outline.stats.messages} messages in ${outline.stats.protoFiles} files`, <a key="d" href="/contracts/eigna-v1.binpb" download className="link-text">Download</a>],
          ]}
        />
        <p className="t-small mt-6 text-center text-faint" data-reveal="">
          Digests of all files are in <Term>manifest.json</Term>.
        </p>
      </HomeSection>
    </div>
  );
}
