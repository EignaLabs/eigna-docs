import type { ComponentType } from "react";
import { DocsBrand } from "@/components/brand/Brand";
import { GitHubMark } from "@/components/icons/Icon";
import { ThemeSegment } from "@/components/layout/ThemeSwitch";
import { Link } from "@/lib/router";
import { cn } from "@/lib/utils";

const COLUMNS: { title: string; links: [label: string, href: string][] }[] = [
  {
    title: "Guides",
    links: [
      ["Getting started", "/getting-started"],
      ["Eigna CLI", "/cli"],
      ["System architecture", "/architecture/overview"],
      ["Bots and ACP", "/architecture/acp"],
      ["Bots and MCP plugins", "/architecture/plugins-mcp"],
      ["Plans and compute", "/architecture/plans"],
    ],
  },
  {
    title: "Reference",
    links: [
      ["REST API", "/api-reference"],
      ["WebSockets", "/websockets"],
      ["Protobuf", "/protobuf"],
      ["SDKs", "/sdks"],
      ["Contract manifest", "/contracts/manifest.json"],
    ],
  },
  {
    title: "Security",
    links: [
      ["Post-quantum security", "/security/post-quantum"],
      ["Zero-knowledge vaults", "/security/zero-knowledge-vault"],
      ["Privacy firewall", "/security/privacy-firewall"],
      ["Safety ablation", "/security/safety-ablation"],
    ],
  },
  {
    title: "Eigna",
    links: [
      ["eigna.ai", "https://www.eigna.ai"],
      ["Eigna Bots", "https://bots.eigna.ai"],
      ["The app", "https://app.eigna.ai"],
      ["Insights", "https://www.eigna.ai/insights"],
      ["Contact", "https://www.eigna.ai/contact"],
    ],
  },
];

const LEGAL: [label: string, href: string][] = [
  ["Privacy", "https://www.eigna.ai/legal/privacy"],
  ["Terms", "https://www.eigna.ai/legal/terms"],
  ["Imprint", "https://www.eigna.ai/legal/imprint"],
  ["Cookies", "https://www.eigna.ai/legal/cookies"],
];

/** Where Eigna is found elsewhere, centred on the last line. */
const SOCIAL: { label: string; href: string; icon: ComponentType }[] = [{ label: "Eigna Labs on GitHub", href: "https://github.com/EignaLabs", icon: GitHubMark }];

/** One rounded sheet, as on the Eigna sites: the closing line beside every section, then the last line with the mode. */
export function Footer({ className }: { className?: string }) {
  return (
    <footer className={cn("shell pb-5 sm:pb-8", className)} data-index="skip">
      <div className="overflow-hidden rounded-[28px] border border-line bg-raised px-[clamp(22px,3.6vw,60px)] pt-[clamp(28px,3.4vw,52px)] light:bg-raised-2 light:border-transparent">
        <div className="grid gap-y-11 xl:grid-cols-[auto_minmax(0,1fr)] xl:gap-x-[clamp(64px,7vw,140px)]">
          <div className="grid content-start gap-6">
            <DocsBrand large />
            <p className="t-h1 m-0 max-w-[12em] text-[clamp(1.75rem,1.2rem+1.5vw,2.75rem)]">
              Always learning.
              <br />
              Yours for good.
            </p>
          </div>

          <nav aria-label="All sections" className="grid grid-cols-2 gap-x-6 gap-y-9 lg:grid-cols-4">
            {COLUMNS.map((column) => (
              <div key={column.title}>
                <p className="mb-4 text-[13px] text-faint">{column.title}</p>
                <ul className="m-0 grid list-none gap-[18px] p-0 sm:gap-2.5">
                  {column.links.map(([label, href]) => (
                    <li key={href}>
                      <Link href={href} className="link-line relative pb-0.5 text-[15px] text-soft after:absolute after:-inset-x-2 after:-inset-y-[9px] hover:text-ink">
                        {label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-[clamp(32px,3.6vw,56px)] grid items-center gap-4 border-t border-line py-5 text-[13px] text-faint lg:grid-cols-[1fr_auto_1fr]">
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-4 sm:gap-y-2.5 lg:justify-start">
            <span suppressHydrationWarning>© {new Date().getFullYear()} Eigna Labs, Inc.</span>
            {LEGAL.map(([label, href]) => (
              <a key={href} href={href} target="_blank" rel="noopener" className="relative transition-colors duration-200 after:absolute after:-inset-x-2 after:-inset-y-2.5 hover:text-ink">
                {label}
              </a>
            ))}
          </div>
          <ul aria-label="Eigna elsewhere" className="m-0 flex list-none items-center justify-center gap-1 p-0">
            {SOCIAL.map(({ label, href, icon: Mark }) => (
              <li key={href}>
                <a href={href} target="_blank" rel="noopener" aria-label={label} className="icon-btn">
                  <Mark />
                </a>
              </li>
            ))}
          </ul>
          <div className="flex justify-center lg:justify-end">
            <ThemeSegment />
          </div>
        </div>
      </div>
    </footer>
  );
}
