import { useEffect, useState, type KeyboardEvent } from "react";

interface FigureBadge {
  text: string;
  tone: string;
}

interface FigureSegment {
  text: string;
  tone?: string;
}

interface FigurePane {
  label: string;
  tone: string;
  segments: FigureSegment[];
}

interface FigureMode {
  id: string;
  label: string;
  tone: string;
  status: string;
  inspectorTitle: string;
  badges: FigureBadge[];
  kind: "code" | "split";
  code?: string;
  left?: FigurePane;
  right?: FigurePane;
  note: string;
}

const MODES: FigureMode[] = [
  {
    "id": "private",
    "label": "1. Private Model (eigna://)",
    "tone": "emerald",
    "status": "eigna:// PQ · Sealed",
    "inspectorTitle": "Live Wire Inspector · Private Model Request",
    "badges": [
      {
        "text": "X25519 + ML-KEM-1024",
        "tone": "emerald"
      },
      {
        "text": "AES-256-GCM",
        "tone": "emerald"
      },
      {
        "text": "Ed25519 + ML-DSA-87",
        "tone": "slate"
      }
    ],
    "kind": "code",
    "code": "POST https://api.eigna.ai/v1/chat/completions\nTarget:   eigna://org/acme/model/coding\nAuth:     X-Eigna-PQ-Auth: eigna-pq1  |  PoP: Ed25519+ML-DSA-87\nEnvelope: { \"v\": 1, \"suite\": \"eigna-v1\", \"ciphertext\": \"9f3a c81e 4b07 d2a1...\" }",
    "note": "Prompts travel end-to-end encrypted directly into your sealed organization model runtime with zero cross-tenant exposure."
  },
  {
    "id": "acp",
    "label": "2. Bot / Harness (ACP)",
    "tone": "sky",
    "status": "ACP · Permission Gate Active",
    "inspectorTitle": "Live Wire Inspector · ACP Session Turn",
    "badges": [
      {
        "text": "ACP JSON-RPC 2.0",
        "tone": "sky"
      },
      {
        "text": "Isolated Bot Disk",
        "tone": "sky"
      },
      {
        "text": "Client Authority",
        "tone": "slate"
      }
    ],
    "kind": "code",
    "code": "{\n  \"jsonrpc\": \"2.0\", \"id\": 7,\n  \"method\": \"session/prompt\",\n  \"params\": { \"bot\": \"Bot A (isolated disk)\", \"cwd\": \"/workspace/acme\", \"permissionGate\": \"required\" }\n}",
    "note": "Each Bot runs with its own dedicated isolated disk. Eigna Bots intercepts every file write or command via session/request_permission."
  },
  {
    "id": "mcp",
    "label": "3. External Plugin (MCP)",
    "tone": "slate",
    "status": "MCP · Scoped Read-Only",
    "inspectorTitle": "Live Wire Inspector · External #plugin Call",
    "badges": [
      {
        "text": "MCP Side-Port",
        "tone": "slate"
      },
      {
        "text": "Read-Only Scope",
        "tone": "slate"
      },
      {
        "text": "0 Vault Keys Exposed",
        "tone": "emerald"
      }
    ],
    "kind": "code",
    "code": "{\n  \"jsonrpc\": \"2.0\", \"id\": 14,\n  \"method\": \"tools/call\",\n  \"params\": { \"plugin\": \"eigna://plugin/github\", \"tool\": \"list_open_issues\", \"scope\": \"read-only\" }\n}",
    "note": "External #plugins sit below the isolation boundary: they receive only allowlisted tool arguments and never see private keys or vault plaintext."
  }
];

export function FigureArchitecture() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [modeIndex, setModeIndex] = useState(0);

  useEffect(() => {
    const readTheme = (): "dark" | "light" => {
      if (typeof document === "undefined") return "dark";
      return document.documentElement.classList.contains("dark") ? "dark" : "light";
    };
    setTheme(readTheme());
    const obs = new MutationObserver(() => setTheme(readTheme()));
    obs.observe(document.documentElement, { attributes: true, attributeFilter: ["class", "data-theme"] });
    return () => obs.disconnect();
  }, []);

  const selectMode = (idx: number) => {
    setModeIndex((idx + MODES.length) % MODES.length);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowRight" || event.key === "ArrowDown") {
      event.preventDefault();
      selectMode(modeIndex + 1);
    } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
      event.preventDefault();
      selectMode(modeIndex - 1);
    } else if (event.key === "1" || event.key === "2" || event.key === "3") {
      event.preventDefault();
      selectMode(Number(event.key) - 1);
    }
  };

  const renderSegments = (segments: FigureSegment[]) =>
    segments.map((seg, idx) => {
      const lines = seg.text.split("\n");
      const content = lines.map((line, li) => (
        <span key={li}>
          {li > 0 ? <br /> : null}
          {line}
        </span>
      ));
      if (seg.tone) {
        return (
          <span key={idx} className="ef-token" data-tone={seg.tone}>
            {content}
          </span>
        );
      }
      return <span key={idx}>{content}</span>;
    });

  const active = MODES[modeIndex];

  return (
    <div className="ef-root" data-theme={theme}>
      <figure className="ef-card" data-mode={active.id}>
        <div className="ef-header">
          <div className="ef-title-wrap">
            <span className="ef-eyebrow">Figure 01 · Three-layer architecture</span>
            <span className="ef-title">How Eigna Connects</span>
          </div>
          <span className="ef-status-pill" data-tone={active.tone}>
            <span className="ef-status-dot" aria-hidden="true" />
            <span>{active.status}</span>
          </span>
        </div>

        <div className="ef-tabs" role="toolbar" aria-label={"How Eigna Connects mode selector"}>
          {MODES.map((m, idx) => (
            <button
              key={m.id}
              type="button"
              className="ef-tab"
              data-mode={m.id}
              data-tone={m.tone}
              data-active={String(idx === modeIndex)}
              aria-pressed={idx === modeIndex}
              onClick={() => selectMode(idx)}
            >
              <span className="ef-tab-dot" aria-hidden="true" />
              <span>{m.label}</span>
            </button>
          ))}
        </div>

        <div
          className="ef-stage"
          tabIndex={0}
          role="group"
          aria-label={"How Eigna Connects"}
          aria-valuetext={active.label + " : " + active.status}
          onClick={() => selectMode(modeIndex + 1)}
          onKeyDown={handleKeyDown}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="ef-svg"
            viewBox="0 0 760 430"
            role="img"
            aria-label={"How Eigna Connects: Eigna Bots on your device routes traffic along three isolated paths: emerald eigna:// post-quantum encryption to your sealed private Eigna Models, sky ACP JSON-RPC 2.0 to isolated Bots and harnesses on separate disks, and slate scoped MCP to external plugins separated by an isolation boundary with zero vault key access."}
          >
            <defs>
      <linearGradient id="fig1-screen-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="var(--ef-emerald)" stopOpacity="0.22" />
        <stop offset="100%" stopColor="var(--ef-sky)" stopOpacity="0.08" />
      </linearGradient>
      <linearGradient id="fig1-emerald-tint" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="var(--ef-emerald)" stopOpacity="0.11" />
        <stop offset="100%" stopColor="var(--ef-emerald)" stopOpacity="0.02" />
      </linearGradient>
      <linearGradient id="fig1-sky-tint" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="var(--ef-sky)" stopOpacity="0.11" />
        <stop offset="100%" stopColor="var(--ef-sky)" stopOpacity="0.02" />
      </linearGradient>
      <linearGradient id="fig1-slate-tint" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="var(--ef-slate)" stopOpacity="0.11" />
        <stop offset="100%" stopColor="var(--ef-slate)" stopOpacity="0.02" />
      </linearGradient>
      <filter id="fig1-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <g>
    
    <circle cx="210" cy="224" r="5" fill="var(--ef-card)" stroke="var(--ef-text-sub)" strokeWidth="1.8" />

    
    <g className="ef-path-group" data-dim-except="private">
      <path d="M 210 224 L 244 224 Q 260 224 260 208 L 260 98 Q 260 82 276 82 L 478 82" fill="none" stroke="var(--ef-emerald)" strokeWidth="2" strokeOpacity="0.38" />
      
    <g data-only="private">
      <path d="M 210 224 L 244 224 Q 260 224 260 208 L 260 98 Q 260 82 276 82 L 478 82" fill="none" stroke="var(--ef-emerald)" strokeWidth="2.6" strokeLinecap="round" className="ef-flow-line" />
      <circle r="4.2" fill="var(--ef-emerald)" filter="url(#fig1-glow)">
        <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.3s" path="M 210 224 L 244 224 Q 260 224 260 208 L 260 98 Q 260 82 276 82 L 478 82" />
      </circle>
      <circle r="3.4" fill="var(--ef-emerald)" opacity="0.8">
        <animateMotion dur="2.1s" repeatCount="indefinite" begin="-1.25s" path="M 210 224 L 244 224 Q 260 224 260 208 L 260 98 Q 260 82 276 82 L 478 82" />
      </circle>
    </g>
      <circle cx="478" cy="82" r="4" fill="var(--ef-emerald)" />
      <g>
    <rect x="311" y="69" width="114" height="26" rx="13" fill="var(--ef-pill-bg)" stroke="var(--ef-emerald-border)" strokeWidth="1" />
    <circle cx="323" cy="82" r="3.2" fill="var(--ef-emerald)" />
    <text x="373" y="82.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-emerald-text)" fontFamily="var(--ef-mono)" fontSize="11.5" fontWeight="600" letterSpacing="0.01em">eigna:// PQ</text>
  </g>
    </g>

    
    <g className="ef-path-group" data-dim-except="acp">
      <path d="M 210 224 L 478 224" fill="none" stroke="var(--ef-sky)" strokeWidth="2" strokeOpacity="0.38" />
      
    <g data-only="acp">
      <path d="M 210 224 L 478 224" fill="none" stroke="var(--ef-sky)" strokeWidth="2.6" strokeLinecap="round" className="ef-flow-line" />
      <circle r="4.2" fill="var(--ef-sky)" filter="url(#fig1-glow)">
        <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.3s" path="M 210 224 L 478 224" />
      </circle>
      <circle r="3.4" fill="var(--ef-sky)" opacity="0.8">
        <animateMotion dur="2.1s" repeatCount="indefinite" begin="-1.25s" path="M 210 224 L 478 224" />
      </circle>
    </g>
      <circle cx="478" cy="224" r="4" fill="var(--ef-sky)" />
      <g>
    <rect x="284" y="211" width="168" height="26" rx="13" fill="var(--ef-pill-bg)" stroke="var(--ef-sky-border)" strokeWidth="1" />
    <circle cx="296" cy="224" r="3.2" fill="var(--ef-sky)" />
    <text x="373" y="224.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-sky-text)" fontFamily="var(--ef-mono)" fontSize="11.5" fontWeight="600" letterSpacing="0.01em">ACP · JSON-RPC 2.0</text>
  </g>
    </g>

    
    <g>
      <line x1="274" y1="303" x2="742" y2="303" stroke="var(--ef-stroke)" strokeWidth="1.2" strokeDasharray="5 5" opacity="0.7" />
      <rect x="282" y="293" width="182" height="20" rx="6" fill="var(--ef-stage)" />
      <text x="373" y="303.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-text-muted)" fontFamily="var(--ef-mono)" fontSize="9.5" fontWeight="650" letterSpacing="0.06em">ISOLATION · NO VAULT KEYS</text>
    </g>

    
    <g className="ef-path-group" data-dim-except="mcp">
      <path d="M 210 224 L 244 224 Q 260 224 260 240 L 260 350 Q 260 366 276 366 L 478 366" fill="none" stroke="var(--ef-slate)" strokeWidth="2" strokeOpacity="0.45" />
      
    <g data-only="mcp">
      <path d="M 210 224 L 244 224 Q 260 224 260 240 L 260 350 Q 260 366 276 366 L 478 366" fill="none" stroke="var(--ef-slate-text)" strokeWidth="2.6" strokeLinecap="round" className="ef-flow-line" />
      <circle r="4.2" fill="var(--ef-slate-text)" filter="url(#fig1-glow)">
        <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.3s" path="M 210 224 L 244 224 Q 260 224 260 240 L 260 350 Q 260 366 276 366 L 478 366" />
      </circle>
      <circle r="3.4" fill="var(--ef-slate-text)" opacity="0.8">
        <animateMotion dur="2.1s" repeatCount="indefinite" begin="-1.25s" path="M 210 224 L 244 224 Q 260 224 260 240 L 260 350 Q 260 366 276 366 L 478 366" />
      </circle>
    </g>
      <circle cx="478" cy="366" r="4" fill="var(--ef-slate)" />
      <g>
    <rect x="308" y="353" width="120" height="26" rx="13" fill="var(--ef-pill-bg)" stroke="var(--ef-slate-border)" strokeWidth="1" />
    <circle cx="320" cy="366" r="3.2" fill="var(--ef-slate)" />
    <text x="373" y="366.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-slate-text)" fontFamily="var(--ef-mono)" fontSize="11.5" fontWeight="600" letterSpacing="0.01em">MCP · Scoped</text>
  </g>
    </g>
  </g>
    <g className="ef-node" data-node="laptop">
    <g><polygon points="118,200 177.4,233 107.6,274 48.2,239" fill="var(--ef-shadow)" /><polygon points="52.2,227 107.6,259 107.6,264 52.2,232" fill="var(--ef-left)" stroke="var(--ef-stroke)" strokeWidth="1.1" strokeLinejoin="round" /><polygon points="107.6,259 173.4,221 173.4,226 107.6,264" fill="var(--ef-right)" stroke="var(--ef-stroke)" strokeWidth="1.1" strokeLinejoin="round" /><polygon points="118,189 173.4,221 107.6,259 52.2,227" fill="var(--ef-top-hi)" stroke="var(--ef-stroke)" strokeWidth="1.1" strokeLinejoin="round" /><polyline points="52.2,227 107.6,259 173.4,221" fill="none" stroke="var(--ef-ridge)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" /></g>
    <polygon points="118.9,197.3 144,211.8 92,241.8 66.9,227.3" fill="var(--ef-right)" stroke="var(--ef-stroke-dim)" strokeWidth="0.8" />
    <line x1="121.5" y1="201.6" x2="74.7" y2="228.6" stroke="var(--ef-stroke-dim)" strokeWidth="0.9" /><line x1="127.5" y1="205.1" x2="80.8" y2="232.1" stroke="var(--ef-stroke-dim)" strokeWidth="0.9" /><line x1="133.6" y1="208.6" x2="86.8" y2="235.6" stroke="var(--ef-stroke-dim)" strokeWidth="0.9" /><line x1="138.8" y1="211.6" x2="92" y2="238.6" stroke="var(--ef-stroke-dim)" strokeWidth="0.9" />
    <polygon points="135.3,222.8 147.4,229.8 123.2,243.8 111.1,236.8" fill="var(--ef-left)" stroke="var(--ef-stroke-dim)" strokeWidth="0.8" />
    <polygon points="106.7,124.5 40.9,162.5 49.6,225.5 115.4,187.5" fill="var(--ef-right)" stroke="var(--ef-stroke)" strokeWidth="1" strokeLinejoin="round" />
    <polygon points="106.7,124.5 109.3,126 43.5,164 40.9,162.5" fill="var(--ef-top-hi)" stroke="var(--ef-stroke)" strokeWidth="0.9" strokeLinejoin="round" />
    <polygon points="109.3,126 43.5,164 52.2,227 118,189" fill="var(--ef-left)" stroke="var(--ef-stroke)" strokeWidth="1.15" strokeLinejoin="round" />
    <polygon points="106,134.1 48.9,167.1 55.5,218.9 112.6,185.9" fill="url(#fig1-screen-grad)" stroke="var(--ef-emerald-border)" strokeWidth="0.9" />
    <polygon points="64.7,160.3 50,168.8 56.1,216.3 70.8,207.8" fill="var(--ef-emerald-soft)" opacity="0.7" />
    <polygon points="101.4,147.4 71.9,164.4 73,172 102.4,155" fill="var(--ef-emerald)" opacity="0.82" />
    <polygon points="97.9,163.4 73.7,177.4 74.7,185 98.9,171" fill="var(--ef-sky)" opacity="0.75" />
    <polygon points="106.6,172.4 75.4,190.4 76.3,198 107.5,180" fill="var(--ef-text-sub)" opacity="0.45" />
    <circle cx="57.7" cy="171.2" r="2.6" fill="var(--ef-emerald)" />

    <circle cx="163" cy="224" r="4.5" fill="var(--ef-card)" stroke="var(--ef-emerald)" strokeWidth="1.6" />
    <line x1="167.5" y1="224" x2="205" y2="224" stroke="var(--ef-stroke)" strokeWidth="2" />

    <text x="112" y="294" textAnchor="middle" fill="var(--ef-text)" fontFamily="var(--ef-sans)" fontSize="15.5" fontWeight="700">Eigna Bots</text>
    <text x="112" y="313" textAnchor="middle" fill="var(--ef-text-sub)" fontFamily="var(--ef-sans)" fontSize="12" fontWeight="500">Your Device</text>
    <g>
    <rect x="28" y="328" width="168" height="24" rx="12" fill="var(--ef-emerald-soft)" stroke="var(--ef-emerald-border)" strokeWidth="1" />
    <circle cx="40" cy="340" r="3.2" fill="var(--ef-emerald)" />
    <text x="117" y="340.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-emerald-text)" fontFamily="var(--ef-mono)" fontSize="11" fontWeight="600" letterSpacing="0.01em">Trusted Client Gate</text>
  </g>
  </g>
    <g className="ef-node" data-dim-except="private">
    <rect x="478" y="18" width="264" height="128" rx="12" fill="var(--ef-card)" stroke="var(--ef-emerald-border)" strokeWidth="1.2" />
    <rect x="478" y="18" width="264" height="128" rx="12" fill="url(#fig1-emerald-tint)" data-only="private" />

    <g transform="translate(0, 4)">
      <g><polygon points="536,110 578.1,133 536,158 493.9,133" fill="var(--ef-shadow)" /><polygon points="497.9,119 536,141 536,148 497.9,126" fill="var(--ef-left)" stroke="var(--ef-stroke)" strokeWidth="1.1" strokeLinejoin="round" /><polygon points="536,141 574.1,119 574.1,126 536,148" fill="var(--ef-right)" stroke="var(--ef-stroke)" strokeWidth="1.1" strokeLinejoin="round" /><polygon points="536,97 574.1,119 536,141 497.9,119" fill="var(--ef-top)" stroke="var(--ef-stroke)" strokeWidth="1.1" strokeLinejoin="round" /><polyline points="497.9,119 536,141 574.1,119" fill="none" stroke="var(--ef-ridge)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" /></g>
      <g><polygon points="506.6,52 536,69 536,131 506.6,114" fill="var(--ef-left)" stroke="var(--ef-emerald-border)" strokeWidth="1.25" strokeLinejoin="round" /><polygon points="536,69 565.4,52 565.4,114 536,131" fill="var(--ef-right)" stroke="var(--ef-emerald-border)" strokeWidth="1.25" strokeLinejoin="round" /><polygon points="536,35 565.4,52 536,69 506.6,52" fill="var(--ef-top-hi)" stroke="var(--ef-emerald-border)" strokeWidth="1.25" strokeLinejoin="round" /><polyline points="506.6,52 536,69 565.4,52" fill="none" stroke="var(--ef-emerald)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" /></g>
      <polygon points="536,43.949999999999996 544,45.55 536,47.15 528,45.55" fill="var(--ef-emerald)" opacity="0.65" /><polygon points="536,47.775 548,49.375 536,50.975 524,49.375" fill="var(--ef-emerald)" opacity="0.95" /><polygon points="536,51.6 548,53.2 536,54.800000000000004 524,53.2" fill="var(--ef-emerald)" opacity="0.95" /><polygon points="536,55.425 544,57.025 536,58.625 528,57.025" fill="var(--ef-emerald)" opacity="0.65" />
      <line x1="536" y1="72" x2="536" y2="126" stroke="var(--ef-emerald)" strokeWidth="1.8" strokeLinecap="round" />

      <g transform="translate(572, 42)">
        <circle cx="0" cy="0" r="13.5" fill="var(--ef-card)" stroke="var(--ef-emerald)" strokeWidth="1.5" />
        <path d="M -4 -1 V -4 A 4 4 0 0 1 4 -4 V -1" fill="none" stroke="var(--ef-emerald-text)" strokeWidth="1.6" strokeLinecap="round" />
        <rect x="-5.5" y="-1" width="11" height="8" rx="2" fill="var(--ef-emerald)" />
      </g>
    </g>

    <text x="598" y="56" fill="var(--ef-text)" fontFamily="var(--ef-sans)" fontSize="14.5" fontWeight="700">Your Eigna Models</text>
    <text x="598" y="76" fill="var(--ef-text-sub)" fontFamily="var(--ef-sans)" fontSize="12">Sealed private engine</text>
    <text x="598" y="94" fill="var(--ef-text-muted)" fontFamily="var(--ef-mono)" fontSize="10.5">eigna://org/*/model/*</text>
    <g>
    <rect x="598" y="110" width="116" height="22" rx="11" fill="var(--ef-emerald-soft)" stroke="var(--ef-emerald-border)" strokeWidth="1" />
    <circle cx="610" cy="121" r="3.2" fill="var(--ef-emerald)" />
    <text x="661" y="121.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-emerald-text)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="600" letterSpacing="0.01em">PQ Encrypted</text>
  </g>
  </g>
    <g className="ef-node" data-dim-except="acp">
    <rect x="478" y="160" width="264" height="128" rx="12" fill="var(--ef-card)" stroke="var(--ef-sky-border)" strokeWidth="1.2" />
    <rect x="478" y="160" width="264" height="128" rx="12" fill="url(#fig1-sky-tint)" data-only="acp" />

    <g>
        <g><polygon points="503,238 520.9,247 503,258 485.1,247" fill="var(--ef-shadow)" /><polygon points="489.1,230 503,238 503,248 489.1,240" fill="var(--ef-left)" stroke="var(--ef-sky-border)" strokeWidth="1" strokeLinejoin="round" /><polygon points="503,238 516.9,230 516.9,240 503,248" fill="var(--ef-right)" stroke="var(--ef-sky-border)" strokeWidth="1" strokeLinejoin="round" /><polygon points="503,222 516.9,230 503,238 489.1,230" fill="var(--ef-top)" stroke="var(--ef-sky-border)" strokeWidth="1" strokeLinejoin="round" /><polyline points="489.1,230 503,238 516.9,230" fill="none" stroke="var(--ef-sky)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" /></g>
        <line x1="492.2" y1="236.8" x2="500" y2="241.3" stroke="var(--ef-sky)" strokeWidth="1.6" strokeLinecap="round" />
        <g><polygon points="489.1,199 503,207 503,235 489.1,227" fill="var(--ef-left)" stroke="var(--ef-stroke)" strokeWidth="1.05" strokeLinejoin="round" /><polygon points="503,207 516.9,199 516.9,227 503,235" fill="var(--ef-right)" stroke="var(--ef-stroke)" strokeWidth="1.05" strokeLinejoin="round" /><polygon points="503,191 516.9,199 503,207 489.1,199" fill="var(--ef-top-hi)" stroke="var(--ef-stroke)" strokeWidth="1.05" strokeLinejoin="round" /><polyline points="489.1,199 503,207 516.9,199" fill="none" stroke="var(--ef-ridge)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" /></g>
        <circle cx="498.7" cy="210.5" r="2.2" fill="var(--ef-sky)" />
        <text x="503" y="272" textAnchor="middle" fill="var(--ef-sky-text)" fontFamily="var(--ef-mono)" fontSize="9.5" fontWeight="650">Bot A</text>
      </g><g>
        <g><polygon points="543,238 560.9,247 543,258 525.1,247" fill="var(--ef-shadow)" /><polygon points="529.1,230 543,238 543,248 529.1,240" fill="var(--ef-left)" stroke="var(--ef-sky-border)" strokeWidth="1" strokeLinejoin="round" /><polygon points="543,238 556.9,230 556.9,240 543,248" fill="var(--ef-right)" stroke="var(--ef-sky-border)" strokeWidth="1" strokeLinejoin="round" /><polygon points="543,222 556.9,230 543,238 529.1,230" fill="var(--ef-top)" stroke="var(--ef-sky-border)" strokeWidth="1" strokeLinejoin="round" /><polyline points="529.1,230 543,238 556.9,230" fill="none" stroke="var(--ef-sky)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" /></g>
        <line x1="532.2" y1="236.8" x2="540" y2="241.3" stroke="var(--ef-sky)" strokeWidth="1.6" strokeLinecap="round" />
        <g><polygon points="529.1,199 543,207 543,235 529.1,227" fill="var(--ef-left)" stroke="var(--ef-stroke)" strokeWidth="1.05" strokeLinejoin="round" /><polygon points="543,207 556.9,199 556.9,227 543,235" fill="var(--ef-right)" stroke="var(--ef-stroke)" strokeWidth="1.05" strokeLinejoin="round" /><polygon points="543,191 556.9,199 543,207 529.1,199" fill="var(--ef-top-hi)" stroke="var(--ef-stroke)" strokeWidth="1.05" strokeLinejoin="round" /><polyline points="529.1,199 543,207 556.9,199" fill="none" stroke="var(--ef-ridge)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" /></g>
        <circle cx="538.7" cy="210.5" r="2.2" fill="var(--ef-sky)" />
        <text x="543" y="272" textAnchor="middle" fill="var(--ef-sky-text)" fontFamily="var(--ef-mono)" fontSize="9.5" fontWeight="650">Bot B</text>
      </g><g>
        <g><polygon points="583,238 600.9,247 583,258 565.1,247" fill="var(--ef-shadow)" /><polygon points="569.1,230 583,238 583,248 569.1,240" fill="var(--ef-left)" stroke="var(--ef-sky-border)" strokeWidth="1" strokeLinejoin="round" /><polygon points="583,238 596.9,230 596.9,240 583,248" fill="var(--ef-right)" stroke="var(--ef-sky-border)" strokeWidth="1" strokeLinejoin="round" /><polygon points="583,222 596.9,230 583,238 569.1,230" fill="var(--ef-top)" stroke="var(--ef-sky-border)" strokeWidth="1" strokeLinejoin="round" /><polyline points="569.1,230 583,238 596.9,230" fill="none" stroke="var(--ef-sky)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" /></g>
        <line x1="572.2" y1="236.8" x2="580" y2="241.3" stroke="var(--ef-sky)" strokeWidth="1.6" strokeLinecap="round" />
        <g><polygon points="569.1,199 583,207 583,235 569.1,227" fill="var(--ef-left)" stroke="var(--ef-stroke)" strokeWidth="1.05" strokeLinejoin="round" /><polygon points="583,207 596.9,199 596.9,227 583,235" fill="var(--ef-right)" stroke="var(--ef-stroke)" strokeWidth="1.05" strokeLinejoin="round" /><polygon points="583,191 596.9,199 583,207 569.1,199" fill="var(--ef-top-hi)" stroke="var(--ef-stroke)" strokeWidth="1.05" strokeLinejoin="round" /><polyline points="569.1,199 583,207 596.9,199" fill="none" stroke="var(--ef-ridge)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" /></g>
        <circle cx="578.7" cy="210.5" r="2.2" fill="var(--ef-sky)" />
        <text x="583" y="272" textAnchor="middle" fill="var(--ef-sky-text)" fontFamily="var(--ef-mono)" fontSize="9.5" fontWeight="650">Bot C</text>
      </g>

    <text x="610" y="196" fill="var(--ef-text)" fontFamily="var(--ef-sans)" fontSize="14" fontWeight="700">Isolated Bots</text>
    <text x="610" y="214" fill="var(--ef-text)" fontFamily="var(--ef-sans)" fontSize="14" fontWeight="700">&amp; Harnesses</text>
    <text x="610" y="234" fill="var(--ef-text-sub)" fontFamily="var(--ef-sans)" fontSize="11.5">Separate isolated</text>
    <text x="610" y="249" fill="var(--ef-text-sub)" fontFamily="var(--ef-sans)" fontSize="11.5">disks per Bot</text>
    <g>
    <rect x="609" y="260.5" width="118" height="21" rx="10.5" fill="var(--ef-sky-soft)" stroke="var(--ef-sky-border)" strokeWidth="1" />
    
    <text x="668" y="271.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-sky-text)" fontFamily="var(--ef-mono)" fontSize="10" fontWeight="600" letterSpacing="0.01em">Client Permission</text>
  </g>
  </g>
    <g className="ef-node" data-dim-except="mcp">
    <rect x="478" y="318" width="264" height="94" rx="12" fill="var(--ef-card)" stroke="var(--ef-slate-border)" strokeWidth="1.2" />
    <rect x="478" y="318" width="264" height="94" rx="12" fill="url(#fig1-slate-tint)" data-only="mcp" />

    <text x="494" y="341" fill="var(--ef-text)" fontFamily="var(--ef-sans)" fontSize="14" fontWeight="700">External #plugins</text>
    <text x="728" y="341" textAnchor="end" fill="var(--ef-text-muted)" fontFamily="var(--ef-mono)" fontSize="10.5">Scoped MCP</text>

    <line x1="494" y1="359" x2="730" y2="359" stroke="var(--ef-stroke-dim)" strokeWidth="1.5" />
    <g>
        <rect x="492" y="362" width="54" height="34" rx="7" fill="var(--ef-surface-chip)" stroke="var(--ef-slate-border)" strokeWidth="1.1" />
        <rect x="509" y="357" width="20" height="5" rx="2" fill="var(--ef-slate)" opacity="0.65" />
        <text x="519" y="380" textAnchor="middle" dominantBaseline="central" fill="var(--ef-text)" fontFamily="var(--ef-mono)" fontSize="11" fontWeight="650">GitHub</text>
      </g><g>
        <rect x="554" y="362" width="54" height="34" rx="7" fill="var(--ef-surface-chip)" stroke="var(--ef-slate-border)" strokeWidth="1.1" />
        <rect x="571" y="357" width="20" height="5" rx="2" fill="var(--ef-slate)" opacity="0.65" />
        <text x="581" y="380" textAnchor="middle" dominantBaseline="central" fill="var(--ef-text)" fontFamily="var(--ef-mono)" fontSize="11" fontWeight="650">Linear</text>
      </g><g>
        <rect x="616" y="362" width="54" height="34" rx="7" fill="var(--ef-surface-chip)" stroke="var(--ef-slate-border)" strokeWidth="1.1" />
        <rect x="633" y="357" width="20" height="5" rx="2" fill="var(--ef-slate)" opacity="0.65" />
        <text x="643" y="380" textAnchor="middle" dominantBaseline="central" fill="var(--ef-text)" fontFamily="var(--ef-mono)" fontSize="11" fontWeight="650">Slack</text>
      </g><g>
        <rect x="678" y="362" width="54" height="34" rx="7" fill="var(--ef-surface-chip)" stroke="var(--ef-slate-border)" strokeWidth="1.1" />
        <rect x="695" y="357" width="20" height="5" rx="2" fill="var(--ef-slate)" opacity="0.65" />
        <text x="705" y="380" textAnchor="middle" dominantBaseline="central" fill="var(--ef-text)" fontFamily="var(--ef-mono)" fontSize="11" fontWeight="650">DB</text>
      </g>
  </g>
          </svg>
        </div>

        <figcaption className="ef-inspector">
          <div className="ef-inspector-bar">
            <span className="ef-inspector-title">{active.inspectorTitle}</span>
            <div className="ef-inspector-badges">
              {active.badges.map((b) => (
                <span key={b.text} className="ef-badge" data-tone={b.tone}>
                  {b.text}
                </span>
              ))}
            </div>
          </div>

          {active.kind === "split" && active.left && active.right ? (
            <div className="ef-split">
              <div className="ef-pane" data-tone={active.left.tone}>
                <div className="ef-pane-head">
                  <span className="ef-pane-label">{active.left.label}</span>
                </div>
                <div className="ef-pane-body">{renderSegments(active.left.segments)}</div>
              </div>
              <div className="ef-pane" data-tone={active.right.tone}>
                <div className="ef-pane-head">
                  <span className="ef-pane-label">{active.right.label}</span>
                </div>
                <div className="ef-pane-body">{renderSegments(active.right.segments)}</div>
              </div>
            </div>
          ) : (
            <pre className="ef-code">{active.code}</pre>
          )}

          <p className="ef-note">{active.note}</p>
        </figcaption>
      </figure>
    </div>
  );
}
