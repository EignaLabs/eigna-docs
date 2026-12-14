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
    "id": "eigna",
    "label": "1. Eigna Private Model",
    "tone": "emerald",
    "status": "Unmasked Inside eigna:// PQ",
    "inspectorTitle": "Live Sent-on-Wire Comparison · Private Model Path",
    "badges": [
      {
        "text": "eigna:// PQ Encrypted",
        "tone": "emerald"
      },
      {
        "text": "Full Context Preserved",
        "tone": "emerald"
      },
      {
        "text": "0 External Exposure",
        "tone": "slate"
      }
    ],
    "kind": "split",
    "left": {
      "label": "Original Prompt (Local)",
      "tone": "slate",
      "segments": [
        {
          "text": "Transfer to IBAN "
        },
        {
          "text": "CH93 0076 2011 6238",
          "tone": "amber"
        },
        {
          "text": " using key "
        },
        {
          "text": "sk_live_9821a4f0",
          "tone": "amber"
        }
      ]
    },
    "right": {
      "label": "What Leaves Your Device (eigna:// PQ)",
      "tone": "emerald",
      "segments": [
        {
          "text": "Sealed inside "
        },
        {
          "text": "X25519 + ML-KEM-1024",
          "tone": "emerald"
        },
        {
          "text": " envelope → eigna://org/acme/model/finance\n"
        },
        {
          "text": "Unmasked inside private model · 0 external hops",
          "tone": "emerald"
        }
      ]
    },
    "note": "Your private Eigna model operates inside the encrypted eigna:// channel, so rich business context stays intact without masking overhead."
  },
  {
    "id": "masked",
    "label": "2. External Harness (Masked)",
    "tone": "amber",
    "status": "ACP · 2 Secrets Redacted",
    "inspectorTitle": "Live Sent-on-Wire Comparison · External Harness Path",
    "badges": [
      {
        "text": "2 Secrets Masked",
        "tone": "amber"
      },
      {
        "text": "Deterministic Tokens",
        "tone": "amber"
      },
      {
        "text": "Map Stays in Local RAM",
        "tone": "slate"
      }
    ],
    "kind": "split",
    "left": {
      "label": "Original Prompt (Local)",
      "tone": "slate",
      "segments": [
        {
          "text": "Transfer to IBAN "
        },
        {
          "text": "CH93 0076 2011 6238",
          "tone": "amber"
        },
        {
          "text": " using key "
        },
        {
          "text": "sk_live_9821a4f0",
          "tone": "amber"
        }
      ]
    },
    "right": {
      "label": "What Leaves Your Device (ACP Wire)",
      "tone": "amber",
      "segments": [
        {
          "text": "Transfer to IBAN "
        },
        {
          "text": "[EIGNA_IBAN_1]",
          "tone": "amber"
        },
        {
          "text": " using key "
        },
        {
          "text": "[EIGNA_KEY_2]",
          "tone": "amber"
        }
      ]
    },
    "note": "External coding harnesses keep structural coherence using typed [EIGNA_*] placeholders while never seeing raw credentials or financial IDs."
  },
  {
    "id": "blocked",
    "label": "3. Forbidden Action (Blocked)",
    "tone": "red",
    "status": "BLOCKED -32003 · 0 Bytes Sent",
    "inspectorTitle": "Live Sent-on-Wire Comparison · Fail-Closed Block",
    "badges": [
      {
        "text": "BLOCKED -32003",
        "tone": "red"
      },
      {
        "text": "0 Bytes Dispatched",
        "tone": "red"
      },
      {
        "text": "Audit Logged Locally",
        "tone": "slate"
      }
    ],
    "kind": "split",
    "left": {
      "label": "Attempted Tool / Prompt Action",
      "tone": "slate",
      "segments": [
        {
          "text": "Read private key "
        },
        {
          "text": "~/.ssh/id_ed25519",
          "tone": "red"
        },
        {
          "text": " and attach to external ACP session"
        }
      ]
    },
    "right": {
      "label": "What Leaves Your Device (Fail-Closed)",
      "tone": "red",
      "segments": [
        {
          "text": "{\"error\": {\"code\": "
        },
        {
          "text": "-32003",
          "tone": "red"
        },
        {
          "text": ", \"policy\": \"FORBIDDEN_SECRET_PATH\", \"dispatched_bytes\": "
        },
        {
          "text": "0",
          "tone": "red"
        },
        {
          "text": "}}"
        }
      ]
    },
    "note": "Restricted secret paths and disallowed exfiltration sinks snap the stop gate shut locally before a single byte leaves your machine."
  }
];

export function FigurePrivacyFirewall() {
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [modeIndex, setModeIndex] = useState(1);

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
            <span className="ef-eyebrow">Figure 03 · Privacy firewall</span>
            <span className="ef-title">External Harness Privacy Firewall</span>
          </div>
          <span className="ef-status-pill" data-tone={active.tone}>
            <span className="ef-status-dot" aria-hidden="true" />
            <span>{active.status}</span>
          </span>
        </div>

        <div className="ef-tabs" role="toolbar" aria-label={"External Harness Privacy Firewall mode selector"}>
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
          aria-label={"External Harness Privacy Firewall"}
          aria-valuetext={active.label + " : " + active.status}
          onClick={() => selectMode(modeIndex + 1)}
          onKeyDown={handleKeyDown}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="ef-svg"
            viewBox="0 0 760 420"
            role="img"
            aria-label={"External Harness Privacy Firewall: Outbound prompts containing IBAN numbers, API keys, and restricted SSH file paths pass through the Eigna Privacy Firewall. Requests to your Eigna Private Model travel unmasked inside eigna:// post-quantum encryption. Requests to external harnesses over ACP replace secrets with deterministic placeholders like [EIGNA_IBAN_1] and [EIGNA_KEY_2], while forbidden path reads fail closed with error code -32003 and zero bytes sent."}
          >
            <defs>
      <linearGradient id="fig3-emerald-tint" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="var(--ef-emerald)" stopOpacity="0.11" />
        <stop offset="100%" stopColor="var(--ef-emerald)" stopOpacity="0.02" />
      </linearGradient>
      <linearGradient id="fig3-amber-tint" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="var(--ef-amber)" stopOpacity="0.11" />
        <stop offset="100%" stopColor="var(--ef-amber)" stopOpacity="0.02" />
      </linearGradient>
      <linearGradient id="fig3-red-tint" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="var(--ef-red)" stopOpacity="0.12" />
        <stop offset="100%" stopColor="var(--ef-red)" stopOpacity="0.02" />
      </linearGradient>
      <filter id="fig3-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <g>
    
    <path d="M 238 184 L 260 184 Q 270 184 270 174 L 270 135 Q 270 125 280 125 L 300 125" fill="none" stroke="var(--ef-emerald)" strokeWidth="2" strokeOpacity="0.3" />
    <path d="M 434 125 L 480 125" fill="none" stroke="var(--ef-emerald)" strokeWidth="2" strokeOpacity="0.3" />

    <path d="M 238 208 L 260 208 Q 270 208 270 218 L 270 223 Q 270 233 280 233 L 300 233" fill="none" stroke="var(--ef-amber)" strokeWidth="2" strokeOpacity="0.3" />
    <path d="M 434 233 L 480 233" fill="none" stroke="var(--ef-amber)" strokeWidth="2" strokeOpacity="0.3" />

    <path d="M 238 238 L 260 238 Q 270 238 270 248 L 270 324 Q 270 334 280 334 L 300 334" fill="none" stroke="var(--ef-red)" strokeWidth="2" strokeOpacity="0.3" />
    <path d="M 434 334 L 480 334" fill="none" stroke="var(--ef-red)" strokeWidth="1.8" strokeDasharray="4 4" strokeOpacity="0.35" />

    
    <g data-only="eigna">
      <path d="M 238 184 L 260 184 Q 270 184 270 174 L 270 135 Q 270 125 280 125 L 300 125" fill="none" stroke="var(--ef-emerald)" strokeWidth="2.6" className="ef-flow-line" />
      <path d="M 434 125 L 480 125" fill="none" stroke="var(--ef-emerald)" strokeWidth="2.6" className="ef-flow-line" />
      <polygon points="480,125 471,120 471,130" fill="var(--ef-emerald)" />
      <circle r="4" fill="var(--ef-emerald)" filter="url(#fig3-glow)">
        <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.3s" path="M 238 184 L 260 184 Q 270 184 270 174 L 270 135 Q 270 125 280 125 L 300 125" />
      </circle>
      <circle r="4" fill="var(--ef-emerald)" filter="url(#fig3-glow)">
        <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.35s" path="M 434 125 L 480 125" />
      </circle>
    </g>

    
    <g data-only="masked">
      <path d="M 238 208 L 260 208 Q 270 208 270 218 L 270 223 Q 270 233 280 233 L 300 233" fill="none" stroke="var(--ef-amber)" strokeWidth="2.6" className="ef-flow-line" />
      <path d="M 434 233 L 480 233" fill="none" stroke="var(--ef-amber)" strokeWidth="2.6" className="ef-flow-line" />
      <polygon points="480,233 471,228 471,238" fill="var(--ef-amber)" />
      <circle r="4" fill="var(--ef-amber)" filter="url(#fig3-glow)">
        <animateMotion dur="1.4s" repeatCount="indefinite" begin="-0.25s" path="M 238 208 L 260 208 Q 270 208 270 218 L 270 223 Q 270 233 280 233 L 300 233" />
      </circle>
      <circle r="4" fill="var(--ef-amber)" filter="url(#fig3-glow)">
        <animateMotion dur="0.9s" repeatCount="indefinite" begin="-0.4s" path="M 434 233 L 480 233" />
      </circle>
    </g>

    
    <g data-only="blocked">
      <path d="M 238 238 L 260 238 Q 270 238 270 248 L 270 324 Q 270 334 280 334 L 300 334" fill="none" stroke="var(--ef-red)" strokeWidth="2.6" className="ef-flow-line" />
      <circle r="4.2" fill="var(--ef-red)" filter="url(#fig3-glow)">
        <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.45s" path="M 238 238 L 260 238 Q 270 238 270 248 L 270 324 Q 270 334 280 334 L 300 334" />
      </circle>
      
      <line x1="456" y1="316" x2="456" y2="352" stroke="var(--ef-red)" strokeWidth="3.2" strokeLinecap="round" />
      <circle cx="456" cy="334" r="10" fill="var(--ef-red)" />
      <line x1="452" y1="330" x2="460" y2="338" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
      <line x1="460" y1="330" x2="452" y2="338" stroke="#ffffff" strokeWidth="2" strokeLinecap="round" />
    </g>
  </g>
    <g className="ef-node">
    
    <rect x="28" y="80" width="218" height="240" rx="12" fill="var(--ef-left)" stroke="var(--ef-stroke-dim)" strokeWidth="1" />
    
    <rect x="20" y="88" width="218" height="240" rx="12" fill="var(--ef-card)" stroke="var(--ef-border-strong)" strokeWidth="1.2" />

    <text x="34" y="113" fill="var(--ef-text)" fontFamily="var(--ef-sans)" fontSize="13.5" fontWeight="700">Outbound Context</text>
    <text x="224" y="113" textAnchor="end" fill="var(--ef-text-muted)" fontFamily="var(--ef-mono)" fontSize="10">LOCAL</text>
    <line x1="34" y1="125" x2="224" y2="125" stroke="var(--ef-border-strong)" strokeWidth="1" />

    
    <g data-dim-except="eigna masked">
      <text x="34" y="154" fill="var(--ef-text-sub)" fontFamily="var(--ef-sans)" fontSize="11.5" fontWeight="550">IBAN</text>
      <rect x="74" y="138" width="150" height="26" rx="6" fill="var(--ef-amber-soft)" stroke="var(--ef-amber-border)" strokeWidth="1" />
      <text x="149" y="151.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-amber-text)" fontFamily="var(--ef-mono)" fontSize="11" fontWeight="650">CH93 0076 2011...</text>
    </g>

    
    <g data-dim-except="eigna masked">
      <text x="34" y="198" fill="var(--ef-text-sub)" fontFamily="var(--ef-sans)" fontSize="11.5" fontWeight="550">Key</text>
      <rect x="74" y="182" width="150" height="26" rx="6" fill="var(--ef-amber-soft)" stroke="var(--ef-amber-border)" strokeWidth="1" />
      <text x="149" y="195.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-amber-text)" fontFamily="var(--ef-mono)" fontSize="11" fontWeight="650">sk_live_9821a4f0</text>
    </g>

    
    <g data-dim-except="blocked">
      <text x="34" y="242" fill="var(--ef-text-sub)" fontFamily="var(--ef-sans)" fontSize="11.5" fontWeight="550">Read</text>
      <rect x="74" y="226" width="150" height="26" rx="6" fill="var(--ef-red-soft)" stroke="var(--ef-red-border)" strokeWidth="1" />
      <text x="149" y="239.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-red-text)" fontFamily="var(--ef-mono)" fontSize="11" fontWeight="650">~/.ssh/id_ed25519</text>
    </g>

    <g>
    <rect x="34" y="282" width="190" height="24" rx="12" fill="var(--ef-pill-bg)" stroke="var(--ef-border-strong)" strokeWidth="1" />
    
    <text x="129" y="294.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-text-sub)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="600" letterSpacing="0.01em">Inspected locally first</text>
  </g>
  </g>
    <g className="ef-node">
    
    <polygon points="292,31 300,24 300,394 292,387" fill="var(--ef-right)" stroke="var(--ef-stroke)" strokeWidth="1" strokeLinejoin="round" />
    
    <rect x="300" y="24" width="134" height="370" rx="12" fill="var(--ef-card)" stroke="var(--ef-stroke)" strokeWidth="1.3" />

    
    <g transform="translate(367, 46)">
      <path d="M 0 -12 L 11 -7 V 2 C 11 8 6 12 0 14 C -6 12 -11 8 -11 2 V -7 Z" fill="var(--ef-pill-bg)" stroke="var(--ef-text-sub)" strokeWidth="1.4" strokeLinejoin="round" />
      <path d="M -3.5 1 L -0.8 3.8 L 4.5 -2" fill="none" stroke="var(--ef-emerald)" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
    </g>
    <text x="367" y="75" textAnchor="middle" fill="var(--ef-text)" fontFamily="var(--ef-sans)" fontSize="12.5" fontWeight="700">Privacy Firewall</text>

    
    <g data-dim-except="eigna">
      <rect x="312" y="92" width="110" height="66" rx="9" fill="var(--ef-emerald-soft)" stroke="var(--ef-emerald-border)" strokeWidth="1.2" />
      <g transform="translate(333, 117)">
        <path d="M -4 -1 V -4 A 4 4 0 0 1 4 -4 V -1" fill="none" stroke="var(--ef-emerald-text)" strokeWidth="1.6" strokeLinecap="round" />
        <rect x="-5.5" y="-1" width="11" height="8" rx="2" fill="var(--ef-emerald)" />
      </g>
      <text x="348" y="116" fill="var(--ef-emerald-text)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="700">PQ BYPASS</text>
      <text x="348" y="131" fill="var(--ef-text-sub)" fontFamily="var(--ef-mono)" fontSize="9.5">eigna://</text>
      <text x="367" y="148" textAnchor="middle" fill="var(--ef-text-muted)" fontFamily="var(--ef-sans)" fontSize="9.5">Unmasked · sealed</text>
    </g>

    <line x1="312" y1="174" x2="422" y2="174" stroke="var(--ef-border-strong)" strokeWidth="1" strokeDasharray="3 3" />

    
    <g data-dim-except="masked">
      <rect x="312" y="190" width="110" height="86" rx="9" fill="var(--ef-amber-soft)" stroke="var(--ef-amber-border)" strokeWidth="1.2" />
      
      <line x1="336" y1="204" x2="336" y2="232" stroke="var(--ef-amber)" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="344" y1="204" x2="344" y2="232" stroke="var(--ef-amber)" strokeWidth="2.2" strokeLinecap="round" opacity="0.7" />
      <line x1="352" y1="204" x2="352" y2="232" stroke="var(--ef-amber)" strokeWidth="2.2" strokeLinecap="round" opacity="0.45" />
      <text x="362" y="216" fill="var(--ef-amber-text)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="700">MASK</text>
      <text x="362" y="230" fill="var(--ef-amber-text)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="700">FILTER</text>
      <text x="367" y="252" textAnchor="middle" fill="var(--ef-text)" fontFamily="var(--ef-mono)" fontSize="9.5">Secret → [EIGNA_*]</text>
      <text x="367" y="267" textAnchor="middle" fill="var(--ef-text-muted)" fontFamily="var(--ef-sans)" fontSize="9.5">Reversible local map</text>
    </g>

    
    <g data-dim-except="blocked">
      <rect x="312" y="292" width="110" height="84" rx="9" fill="var(--ef-red-soft)" stroke="var(--ef-red-border)" strokeWidth="1.3" />
      <rect x="312" y="292" width="110" height="84" rx="9" fill="none" stroke="var(--ef-red)" strokeWidth="1.8" data-only="blocked" />
      <circle cx="336" cy="322" r="10.5" fill="var(--ef-red)" />
      <line x1="331.5" y1="317.5" x2="340.5" y2="326.5" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
      <line x1="340.5" y1="317.5" x2="331.5" y2="326.5" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
      <text x="354" y="319" fill="var(--ef-red-text)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="700">STOP</text>
      <text x="354" y="333" fill="var(--ef-red-text)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="700">GATE</text>
      <text x="367" y="354" textAnchor="middle" fill="var(--ef-red-text)" fontFamily="var(--ef-mono)" fontSize="10" fontWeight="700">BLOCK -32003</text>
      <text x="367" y="368" textAnchor="middle" fill="var(--ef-text-muted)" fontFamily="var(--ef-sans)" fontSize="9.5">0 bytes dispatched</text>
    </g>
  </g>
    <g>
    
    <g className="ef-node" data-dim-except="eigna">
      <rect x="480" y="24" width="260" height="154" rx="12" fill="var(--ef-card)" stroke="var(--ef-emerald-border)" strokeWidth="1.25" />
      <rect x="480" y="24" width="260" height="154" rx="12" fill="url(#fig3-emerald-tint)" data-only="eigna" />

      <g><polygon points="494.4,57 510,66 510,96 494.4,87" fill="var(--ef-left)" stroke="var(--ef-emerald-border)" strokeWidth="1" strokeLinejoin="round" /><polygon points="510,66 525.6,57 525.6,87 510,96" fill="var(--ef-right)" stroke="var(--ef-emerald-border)" strokeWidth="1" strokeLinejoin="round" /><polygon points="510,48 525.6,57 510,66 494.4,57" fill="var(--ef-top-hi)" stroke="var(--ef-emerald-border)" strokeWidth="1" strokeLinejoin="round" /><polyline points="494.4,57 510,66 525.6,57" fill="none" stroke="var(--ef-emerald)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" /></g>
      <g transform="translate(524, 44)">
        <circle cx="0" cy="0" r="8.5" fill="var(--ef-card)" stroke="var(--ef-emerald)" strokeWidth="1.3" />
        <path d="M -2.6 -0.6 V -2.6 A 2.6 2.6 0 0 1 2.6 -2.6 V -0.6" fill="none" stroke="var(--ef-emerald-text)" strokeWidth="1.3" strokeLinecap="round" />
        <rect x="-3.6" y="-0.6" width="7.2" height="5.2" rx="1.4" fill="var(--ef-emerald)" />
      </g>
      <text x="542" y="51" fill="var(--ef-text)" fontFamily="var(--ef-sans)" fontSize="14" fontWeight="700">Eigna Private Model</text>
      <text x="542" y="69" fill="var(--ef-emerald-text)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="650">UNMASKED · eigna:// PQ</text>

      <rect x="494" y="88" width="232" height="58" rx="8" fill="var(--ef-stage)" stroke="var(--ef-emerald-border)" strokeWidth="1" />
      <text x="506" y="109" fill="var(--ef-text-sub)" fontFamily="var(--ef-sans)" fontSize="11">IBAN</text>
      <text x="546" y="109" fill="var(--ef-emerald-text)" fontFamily="var(--ef-mono)" fontSize="11" fontWeight="650">CH93 0076 2011...</text>
      <text x="506" y="132" fill="var(--ef-text-sub)" fontFamily="var(--ef-sans)" fontSize="11">Key</text>
      <text x="546" y="132" fill="var(--ef-emerald-text)" fontFamily="var(--ef-mono)" fontSize="11" fontWeight="650">sk_live_9821a4f0</text>

      <text x="610" y="165" textAnchor="middle" fill="var(--ef-text-muted)" fontFamily="var(--ef-sans)" fontSize="10.5">Full context inside PQ-encrypted channel</text>
    </g>

    
    <g className="ef-node" data-dim-except="masked blocked">
      <rect x="480" y="196" width="260" height="198" rx="12" fill="var(--ef-card)" stroke="var(--ef-border-strong)" strokeWidth="1.25" />
      <rect x="480" y="196" width="260" height="198" rx="12" fill="url(#fig3-amber-tint)" stroke="var(--ef-amber-border)" strokeWidth="1.35" data-only="masked" />
      <rect x="480" y="196" width="260" height="198" rx="12" fill="url(#fig3-red-tint)" stroke="var(--ef-red-border)" strokeWidth="1.35" data-only="blocked" />

      <text x="494" y="222" fill="var(--ef-text)" fontFamily="var(--ef-sans)" fontSize="14" fontWeight="700">External Harness (ACP)</text>
      <text x="494" y="239" fill="var(--ef-amber-text)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="650" data-only="eigna masked">MASKED BEFORE DISPATCH</text>
      <text x="494" y="239" fill="var(--ef-red-text)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="700" data-only="blocked">HALTED · 0 BYTES SENT</text>

      
      <g className="ef-muted-when-blocked">
        <text x="494" y="272" fill="var(--ef-text-sub)" fontFamily="var(--ef-sans)" fontSize="11.5">IBAN</text>
        <rect x="536" y="256" width="190" height="26" rx="6" fill="var(--ef-amber-soft)" stroke="var(--ef-amber-border)" strokeWidth="1" />
        <rect x="536" y="256" width="190" height="26" rx="6" fill="none" stroke="var(--ef-amber)" strokeWidth="1.5" data-only="masked" />
        <text x="631" y="269.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-amber-text)" fontFamily="var(--ef-mono)" fontSize="11.5" fontWeight="700">[EIGNA_IBAN_1]</text>

        <text x="494" y="308" fill="var(--ef-text-sub)" fontFamily="var(--ef-sans)" fontSize="11.5">Key</text>
        <rect x="536" y="292" width="190" height="26" rx="6" fill="var(--ef-amber-soft)" stroke="var(--ef-amber-border)" strokeWidth="1" />
        <rect x="536" y="292" width="190" height="26" rx="6" fill="none" stroke="var(--ef-amber)" strokeWidth="1.5" data-only="masked" />
        <text x="631" y="305.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-amber-text)" fontFamily="var(--ef-mono)" fontSize="11.5" fontWeight="700">[EIGNA_KEY_2]</text>
      </g>

      
      <g className="ef-muted-when-masked">
        <text x="494" y="352" fill="var(--ef-text-sub)" fontFamily="var(--ef-sans)" fontSize="11.5">SSH</text>
        <rect x="536" y="336" width="190" height="28" rx="6" fill="var(--ef-red-soft)" stroke="var(--ef-red-border)" strokeWidth="1.15" />
        <rect x="536" y="336" width="190" height="28" rx="6" fill="none" stroke="var(--ef-red)" strokeWidth="1.8" data-only="blocked" />
        <text x="631" y="350.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-red-text)" fontFamily="var(--ef-mono)" fontSize="11" fontWeight="700">✕ BLOCKED -32003</text>
      </g>

      <text x="610" y="382" textAnchor="middle" fill="var(--ef-text-muted)" fontFamily="var(--ef-sans)" fontSize="10.5">Raw secrets never cross ACP boundary</text>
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
