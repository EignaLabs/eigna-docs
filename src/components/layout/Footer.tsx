import { useEffect, useRef, useState } from "react";
import { DocsBrand, Figure } from "@/components/brand/Brand";
import { GitHubMark } from "@/components/icons/Icon";
import { ThemeSegment } from "@/components/layout/ThemeSwitch";
import { Link } from "@/lib/router";
import { cn } from "@/lib/utils";

const COLUMNS: { title: string; links: [label: string, href: string][] }[] = [
  {
    title: "Guides",
    links: [
      ["Getting started", "/getting-started"],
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

/** The Figure at the foot of the page: it lights up crossing by crossing once it is seen, and again on hover. */
function FooterFigure() {
  const host = useRef<HTMLDivElement>(null);
  const [lit, setLit] = useState(false);
  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setLit(entry.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <div ref={host} className={cn("footer-figure hidden sm:block", lit && "is-lit")} aria-hidden="true">
      <Figure className="h-[clamp(108px,11vw,168px)] w-auto" />
    </div>
  );
}

/** One rounded sheet, as on the Eigna sites: the closing line, every section, then the last line with the mode. */
export function Footer({ className }: { className?: string }) {
  return (
    <footer className={cn("shell pb-5 sm:pb-8", className)} data-index="skip">
      <div className="overflow-hidden rounded-[28px] border border-line bg-raised px-[clamp(22px,3.6vw,60px)] pt-[clamp(32px,4.2vw,64px)] light:bg-raised-2 light:border-transparent">
        <div className="flex items-end justify-between gap-8">
          <div className="grid gap-7">
            <DocsBrand large />
            <p className="t-h1 max-w-[12em]">
              Always learning.
              <br />
              Yours for good.
            </p>
          </div>
          <FooterFigure />
        </div>

        <nav aria-label="All sections" className="mt-[clamp(44px,5.4vw,84px)] grid grid-cols-2 gap-x-6 gap-y-10 lg:grid-cols-4">
          {COLUMNS.map((column) => (
            <div key={column.title}>
              <p className="mb-4 text-[13px] text-faint">{column.title}</p>
              <ul className="m-0 grid list-none gap-2.5 p-0">
                {column.links.map(([label, href]) => (
                  <li key={href}>
                    <Link href={href} className="link-line pb-0.5 text-[15px] text-soft hover:text-ink">
                      {label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>

        <div className="mt-[clamp(40px,5vw,76px)] flex flex-col gap-6 border-t border-line py-6 text-[13px] text-faint md:flex-row md:items-center md:justify-between">
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
            <span suppressHydrationWarning>© {new Date().getFullYear()} Eigna Labs, Inc.</span>
            {LEGAL.map(([label, href]) => (
              <a key={href} href={href} target="_blank" rel="noopener" className="transition-colors duration-200 hover:text-ink">
                {label}
              </a>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <a href="https://github.com/EignaLabs" target="_blank" rel="noopener" aria-label="Eigna Labs on GitHub" className="icon-btn">
              <GitHubMark />
            </a>
            <ThemeSegment />
          </div>
        </div>
      </div>
    </footer>
  );
}
