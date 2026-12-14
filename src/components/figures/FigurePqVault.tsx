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
    "id": "seal",
    "label": "1. Seal & Upload",
    "tone": "emerald",
    "status": "Encrypted Locally → Blind Upload",
    "inspectorTitle": "Live Payload Inspector · POST /v1/vault/records",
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
        "text": "Private Key: Local Only",
        "tone": "slate"
      }
    ],
    "kind": "split",
    "left": {
      "label": "On Your Device (Before Upload)",
      "tone": "emerald",
      "segments": [
        {
          "text": "File: "
        },
        {
          "text": "Q4-board-memo.pdf",
          "tone": "emerald"
        },
        {
          "text": "\nContent: Contract draft · Acme · Margin 68.4%\nAction: Sealed locally in client RAM before upload"
        }
      ]
    },
    "right": {
      "label": "Sent to POST /v1/vault/records",
      "tone": "slate",
      "segments": [
        {
          "text": "{ \"uri\": \"eigna://vault/vlt-org-primary\",\n  \"suite\": \"eigna-v1\", \"kem_ct\": \"mL8k...2q==\",\n  \"ciphertext\": \""
        },
        {
          "text": "9f3a c81e 4b07 d2a1...",
          "tone": "amber"
        },
        {
          "text": "\" }"
        }
      ]
    },
    "note": "Encryption finishes before the request touches the network. Private keys are never serialized or sent to Eigna."
  },
  {
    "id": "cloud",
    "label": "2. What Eigna DB Sees",
    "tone": "amber",
    "status": "0 Bytes Plaintext on Server",
    "inspectorTitle": "Live Storage Inspector · Eigna Cloud DB Row",
    "badges": [
      {
        "text": "0 Bytes Plaintext",
        "tone": "amber"
      },
      {
        "text": "Server Can Decrypt: NO",
        "tone": "amber"
      },
      {
        "text": "Opaque Envelope",
        "tone": "slate"
      }
    ],
    "kind": "code",
    "code": "record_id:           \"rec_01j9vault001\"\nvault_uri:           \"eigna://vault/vlt-org-primary\"\nciphertext:          \"9f3a c81e 4b07 d2a1 7e04 b19c f652 0a83 3d88 e1f0 94ab 6c21...\"\nprivate_key_stored:  false   // Eigna servers hold 0 bytes of plaintext",
    "note": "Even with full database access, Eigna stores only authenticated ciphertext bytes and public verification fingerprints."
  },
  {
    "id": "reveal",
    "label": "3. Passkey Reveal Locally",
    "tone": "sky",
    "status": "WebAuthn UV Required · Local Decrypt",
    "inspectorTitle": "Live Custody Inspector · Passkey Local Unlock",
    "badges": [
      {
        "text": "userVerification: required",
        "tone": "sky"
      },
      {
        "text": "Decrypt: Device RAM Only",
        "tone": "sky"
      },
      {
        "text": "Auto-Zeroize on Lock",
        "tone": "emerald"
      }
    ],
    "kind": "code",
    "code": "1. WebAuthn Passkey prompt → Touch ID / Hardware Key verified (userVerification: \"required\")\n2. GET /v1/vault/records/rec_01j9vault001 → downloads opaque ciphertext to your device\n3. Decrypted strictly in local device memory → \"Q4-board-memo.pdf\" revealed & zeroized on idle",
    "note": "Background scripts or remote servers cannot unlock vault records without a fresh live biometric or hardware Passkey assertion."
  }
];

export function FigurePqVault() {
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
            <span className="ef-eyebrow">Figure 02 · Zero-knowledge vault</span>
            <span className="ef-title">Zero-Knowledge Vault & Passkey Custody</span>
          </div>
          <span className="ef-status-pill" data-tone={active.tone}>
            <span className="ef-status-dot" aria-hidden="true" />
            <span>{active.status}</span>
          </span>
        </div>

        <div className="ef-tabs" role="toolbar" aria-label={"Zero-Knowledge Vault & Passkey Custody mode selector"}>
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
          aria-label={"Zero-Knowledge Vault & Passkey Custody"}
          aria-valuetext={active.label + " : " + active.status}
          onClick={() => selectMode(modeIndex + 1)}
          onKeyDown={handleKeyDown}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="ef-svg"
            viewBox="0 0 760 400"
            role="img"
            aria-label={"Zero-Knowledge Vault and Passkey Custody: Plaintext documents like Q4-board-memo.pdf encrypt locally on your device inside a post-quantum X25519 plus ML-KEM-1024 and AES-256-GCM seal while private keys remain behind WebAuthn Passkey verification. Eigna Cloud DB persists opaque hex ciphertext only and holds zero bytes of plaintext."}
          >
            <defs>
      <linearGradient id="fig2-cyl-grad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stopColor="var(--ef-left)" />
        <stop offset="45%" stopColor="var(--ef-top-hi)" />
        <stop offset="100%" stopColor="var(--ef-right)" />
      </linearGradient>
      <linearGradient id="fig2-sky-tint" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="var(--ef-sky)" stopOpacity="0.12" />
        <stop offset="100%" stopColor="var(--ef-sky)" stopOpacity="0.02" />
      </linearGradient>
      <linearGradient id="fig2-slate-tint" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="var(--ef-amber)" stopOpacity="0.1" />
        <stop offset="100%" stopColor="var(--ef-slate)" stopOpacity="0.03" />
      </linearGradient>
      <filter id="fig2-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    <g>
    
    <rect x="18" y="18" width="450" height="364" rx="14" fill="none" stroke="var(--ef-emerald-border)" strokeWidth="1.2" strokeDasharray="6 5" opacity="0.7" />
    <text x="36" y="42" fill="var(--ef-emerald-text)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="650" letterSpacing="0.06em">YOUR DEVICE · LOCAL KEY ONLY</text>

    
    <line x1="494" y1="22" x2="494" y2="378" stroke="var(--ef-stroke)" strokeWidth="1.25" strokeDasharray="5 5" opacity="0.7" />
  </g>
    <g className="ef-node" data-dim-except="seal reveal">
    
    <rect x="44" y="58" width="186" height="134" rx="10" fill="var(--ef-left)" stroke="var(--ef-stroke-dim)" strokeWidth="1" />
    
    <rect x="36" y="66" width="186" height="134" rx="10" fill="var(--ef-card)" stroke="var(--ef-emerald-border)" strokeWidth="1.25" />
    <rect x="36" y="66" width="186" height="134" rx="10" fill="url(#fig2-sky-tint)" data-only="reveal" />

    
    <rect x="48" y="77" width="14" height="17" rx="2.5" fill="var(--ef-emerald-soft)" stroke="var(--ef-emerald)" strokeWidth="1.1" />
    <line x1="51.5" y1="82.5" x2="58.5" y2="82.5" stroke="var(--ef-emerald)" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="51.5" y1="86.5" x2="58.5" y2="86.5" stroke="var(--ef-emerald)" strokeWidth="1.2" strokeLinecap="round" />
    <line x1="51.5" y1="90.5" x2="56" y2="90.5" stroke="var(--ef-emerald)" strokeWidth="1.2" strokeLinecap="round" />
    <text x="69" y="89" fill="var(--ef-text)" fontFamily="var(--ef-mono)" fontSize="11.5" fontWeight="650">Q4-board-memo.pdf</text>
    <line x1="48" y1="102" x2="210" y2="102" stroke="var(--ef-border-strong)" strokeWidth="1" />

    
    <text x="48" y="121" fill="var(--ef-text)" fontFamily="var(--ef-sans)" fontSize="11.5" fontWeight="600">Contract draft · Acme</text>
    <text x="48" y="139" fill="var(--ef-text-sub)" fontFamily="var(--ef-sans)" fontSize="11">Q4 margin forecast: 68.4%</text>
    <text x="48" y="157" fill="var(--ef-text-sub)" fontFamily="var(--ef-sans)" fontSize="11">Board approval memo</text>

    
    <g data-only="seal cloud">
      <g>
    <rect x="50" y="170" width="158" height="22" rx="11" fill="var(--ef-emerald-soft)" stroke="var(--ef-emerald-border)" strokeWidth="1" />
    
    <text x="129" y="181.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-emerald-text)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="600" letterSpacing="0.01em">Plaintext · Local Only</text>
  </g>
    </g>
    <g data-only="reveal">
      <g>
    <rect x="48" y="170" width="162" height="22" rx="11" fill="var(--ef-sky-soft)" stroke="var(--ef-sky-border)" strokeWidth="1" />
    <circle cx="60" cy="181" r="3.2" fill="var(--ef-sky)" />
    <text x="134" y="181.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-sky-text)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="600" letterSpacing="0.01em">Unlocked Locally Only</text>
  </g>
    </g>

    
    <rect x="36" y="216" width="186" height="84" rx="10" fill="var(--ef-card)" stroke="var(--ef-stroke)" strokeWidth="1.15" />
    <rect x="36" y="216" width="186" height="84" rx="10" fill="url(#fig2-sky-tint)" stroke="var(--ef-sky)" strokeWidth="1.6" data-only="reveal" />

    
    <g transform="translate(68, 258)">
      <circle cx="0" cy="0" r="21" fill="var(--ef-sky-soft)" stroke="var(--ef-sky-border)" strokeWidth="1.15" />
      <circle cx="0" cy="0" r="24.5" fill="none" stroke="var(--ef-sky)" strokeWidth="1.4" className="ef-pulse" data-only="reveal" />
      <path d="M -9 4 V -2 A 9 9 0 0 1 9 -2 V 3" fill="none" stroke="var(--ef-sky-text)" strokeWidth="1.5" strokeLinecap="round" opacity="0.65" />
      <path d="M -6 8 V -2 A 6 6 0 0 1 6 -2 V 6" fill="none" stroke="var(--ef-sky-text)" strokeWidth="1.6" strokeLinecap="round" />
      <path d="M -3 10 V -1.5 A 3 3 0 0 1 3 -1.5 V 8" fill="none" stroke="var(--ef-sky-text)" strokeWidth="1.6" strokeLinecap="round" />
      <line x1="0" y1="0" x2="0" y2="9.5" stroke="var(--ef-sky-text)" strokeWidth="1.6" strokeLinecap="round" />
    </g>

    <text x="100" y="241" fill="var(--ef-text)" fontFamily="var(--ef-sans)" fontSize="12.5" fontWeight="700">Touch ID / Passkey</text>
    <text x="100" y="259" fill="var(--ef-sky-text)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="600">WebAuthn UV: req</text>
    <text x="100" y="277" fill="var(--ef-text-muted)" fontFamily="var(--ef-mono)" fontSize="10">eigna_pq1_... key</text>

    
    <g>
    <rect x="37" y="325" width="184" height="26" rx="13" fill="var(--ef-emerald-soft)" stroke="var(--ef-emerald-border)" strokeWidth="1" />
    <circle cx="49" cy="338" r="3.2" fill="var(--ef-emerald)" />
    <text x="134" y="338.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-emerald-text)" fontFamily="var(--ef-mono)" fontSize="11" fontWeight="600" letterSpacing="0.01em">Private Key stays local</text>
  </g>
  </g>
    <g className="ef-node" data-dim-except="seal reveal">
    <g><polygon points="370,172 412.1,195 370,220 327.9,195" fill="var(--ef-shadow)" /><polygon points="331.9,179 370,201 370,210 331.9,188" fill="var(--ef-left)" stroke="var(--ef-stroke)" strokeWidth="1.1" strokeLinejoin="round" /><polygon points="370,201 408.1,179 408.1,188 370,210" fill="var(--ef-right)" stroke="var(--ef-stroke)" strokeWidth="1.1" strokeLinejoin="round" /><polygon points="370,157 408.1,179 370,201 331.9,179" fill="var(--ef-top)" stroke="var(--ef-stroke)" strokeWidth="1.1" strokeLinejoin="round" /><polyline points="331.9,179 370,201 408.1,179" fill="none" stroke="var(--ef-ridge)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" /></g>
    <g><polygon points="338.8,127 370,145 370,191 338.8,173" fill="var(--ef-left)" stroke="var(--ef-emerald-border)" strokeWidth="1.3" strokeLinejoin="round" /><polygon points="370,145 401.2,127 401.2,173 370,191" fill="var(--ef-right)" stroke="var(--ef-emerald-border)" strokeWidth="1.3" strokeLinejoin="round" /><polygon points="370,109 401.2,127 370,145 338.8,127" fill="var(--ef-top-hi)" stroke="var(--ef-emerald-border)" strokeWidth="1.3" strokeLinejoin="round" /><polyline points="338.8,127 370,145 401.2,127" fill="none" stroke="var(--ef-emerald)" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" opacity="0.85" /></g>

    
    <g transform="translate(370, 122)">
      <circle cx="0" cy="0" r="18" fill="var(--ef-card)" stroke="var(--ef-emerald)" strokeWidth="1.6" />
      <circle cx="0" cy="0" r="18" fill="var(--ef-card)" stroke="var(--ef-sky)" strokeWidth="1.8" data-only="reveal" />
      <path d="M -5.5 -1 V -5.5 A 5.5 5.5 0 0 1 5.5 -5.5 V -1" fill="none" stroke="var(--ef-emerald-text)" strokeWidth="2" strokeLinecap="round" data-only="seal cloud" />
      <path d="M -5.5 -1 V -5.5 A 5.5 5.5 0 0 1 5.5 -5.5 V -3" fill="none" stroke="var(--ef-sky-text)" strokeWidth="2" strokeLinecap="round" data-only="reveal" />
      <rect x="-7.5" y="-1" width="15" height="10.5" rx="2.5" fill="var(--ef-emerald)" data-only="seal cloud" />
      <rect x="-7.5" y="-1" width="15" height="10.5" rx="2.5" fill="var(--ef-sky)" data-only="reveal" />
      <circle cx="0" cy="4.2" r="1.6" fill="var(--ef-card)" />
    </g>

    <text x="370" y="232" textAnchor="middle" fill="var(--ef-text)" fontFamily="var(--ef-sans)" fontSize="14.5" fontWeight="700">Client-Side Seal</text>

    <g>
    <rect x="288" y="248" width="164" height="24" rx="12" fill="var(--ef-card)" stroke="var(--ef-emerald-border)" strokeWidth="1" />
    
    <text x="370" y="260.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-emerald-text)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="600" letterSpacing="0.01em">X25519 + ML-KEM-1024</text>
  </g>

    <g>
    <rect x="288" y="278" width="164" height="24" rx="12" fill="var(--ef-card)" stroke="var(--ef-border-strong)" strokeWidth="1" />
    
    <text x="370" y="290.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-text-sub)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="600" letterSpacing="0.01em">AES-256-GCM · ML-DSA</text>
  </g>

    <g data-only="seal cloud">
      <g>
    <rect x="288" y="325" width="164" height="26" rx="13" fill="var(--ef-pill-bg)" stroke="var(--ef-emerald-border)" strokeWidth="1" />
    
    <text x="370" y="338.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-emerald-text)" fontFamily="var(--ef-mono)" fontSize="11" fontWeight="600" letterSpacing="0.01em">Doc → 9f3a c81e...</text>
  </g>
    </g>
    <g data-only="reveal">
      <g>
    <rect x="288" y="325" width="164" height="26" rx="13" fill="var(--ef-pill-bg)" stroke="var(--ef-sky-border)" strokeWidth="1" />
    
    <text x="370" y="338.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-sky-text)" fontFamily="var(--ef-mono)" fontSize="11" fontWeight="600" letterSpacing="0.01em">9f3a c81e... → Doc</text>
  </g>
    </g>
  </g>
    <g className="ef-node" data-dim-except="seal cloud reveal">
    
    <rect x="514" y="18" width="228" height="364" rx="14" fill="var(--ef-card)" stroke="var(--ef-border-strong)" strokeWidth="1.2" />
    <rect x="514" y="18" width="228" height="364" rx="14" fill="url(#fig2-slate-tint)" stroke="var(--ef-amber-border)" strokeWidth="1.6" data-only="cloud" />

    <text x="628" y="42" textAnchor="middle" fill="var(--ef-text-muted)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="650" letterSpacing="0.06em">EIGNA CLOUD DB · BLIND</text>

    <g><ellipse cx="628" cy="183" rx="59.4" ry="20.2" fill="var(--ef-shadow)" /><path d="M 572 154 L 572 176 A 56 18 0 0 0 684 176 L 684 154 Z" fill="url(#fig2-cyl-grad)" stroke="var(--ef-stroke)" strokeWidth="1.15" strokeLinejoin="round" /><ellipse cx="628" cy="154" rx="56" ry="18" fill="var(--ef-top)" stroke="var(--ef-stroke)" strokeWidth="1.15" /><path d="M 572 154 A 56 18 0 0 0 684 154" fill="none" stroke="var(--ef-ridge)" strokeWidth="1" opacity="0.85" /></g>
    <g><path d="M 572 125 L 572 147 A 56 18 0 0 0 684 147 L 684 125 Z" fill="url(#fig2-cyl-grad)" stroke="var(--ef-stroke)" strokeWidth="1.15" strokeLinejoin="round" /><ellipse cx="628" cy="125" rx="56" ry="18" fill="var(--ef-top)" stroke="var(--ef-stroke)" strokeWidth="1.15" /><path d="M 572 125 A 56 18 0 0 0 684 125" fill="none" stroke="var(--ef-ridge)" strokeWidth="1" opacity="0.85" /></g>
    <g><path d="M 572 96 L 572 118 A 56 18 0 0 0 684 118 L 684 96 Z" fill="url(#fig2-cyl-grad)" stroke="var(--ef-slate-border)" strokeWidth="1.15" strokeLinejoin="round" /><ellipse cx="628" cy="96" rx="56" ry="18" fill="var(--ef-top-hi)" stroke="var(--ef-slate-border)" strokeWidth="1.15" /><path d="M 572 96 A 56 18 0 0 0 684 96" fill="none" stroke="var(--ef-ridge)" strokeWidth="1" opacity="0.85" /></g>

    
    <circle cx="592" cy="116" r="2.3" fill="var(--ef-slate)" />
    <circle cx="601" cy="118" r="2.3" fill="var(--ef-emerald)" opacity="0.8" />
    <circle cx="592" cy="145" r="2.3" fill="var(--ef-slate)" />
    <circle cx="601" cy="147" r="2.3" fill="var(--ef-slate)" opacity="0.6" />
    <circle cx="592" cy="174" r="2.3" fill="var(--ef-slate)" />
    <circle cx="601" cy="176" r="2.3" fill="var(--ef-slate)" opacity="0.6" />

    
    <rect x="530" y="216" width="196" height="84" rx="10" fill="var(--ef-stage)" stroke="var(--ef-slate-border)" strokeWidth="1.15" />
    <rect x="530" y="216" width="196" height="84" rx="10" fill="none" stroke="var(--ef-amber)" strokeWidth="1.5" data-only="cloud" />

    <text x="542" y="234" fill="var(--ef-text-muted)" fontFamily="var(--ef-mono)" fontSize="9.5" fontWeight="650" letterSpacing="0.05em">CIPHERTEXT BLOCKS</text>
    <text x="714" y="234" textAnchor="end" fill="var(--ef-amber-text)" fontFamily="var(--ef-mono)" fontSize="9.5" fontWeight="650">0 B CLEAR</text>
    <line x1="542" y1="242" x2="714" y2="242" stroke="var(--ef-border-strong)" strokeWidth="1" />

    <text x="628" y="259" textAnchor="middle" fill="var(--ef-slate-text)" fontFamily="var(--ef-mono)" fontSize="11.5" fontWeight="550">9f3a c81e 4b07 d2a1</text>
    <text x="628" y="276" textAnchor="middle" fill="var(--ef-slate-text)" fontFamily="var(--ef-mono)" fontSize="11.5" fontWeight="550">7e04 b19c f652 0a83</text>
    <text x="628" y="292" textAnchor="middle" fill="var(--ef-text-muted)" fontFamily="var(--ef-mono)" fontSize="11">3d88 e1f0 94ab 6c21</text>

    
    <g>
    <rect x="530" y="325" width="196" height="26" rx="13" fill="var(--ef-slate-soft)" stroke="var(--ef-slate-border)" strokeWidth="1" />
    <circle cx="542" cy="338" r="3.2" fill="var(--ef-amber)" />
    <text x="633" y="338.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-slate-text)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="600" letterSpacing="0.01em">Eigna sees ciphertext only</text>
  </g>
  </g>
    <g>
    
    <g data-dim-except="seal reveal">
      <path d="M 224 132 L 324 132" fill="none" stroke="var(--ef-stroke)" strokeWidth="2" opacity="0.45" />
      <g data-only="seal">
        <path d="M 224 132 L 324 132" fill="none" stroke="var(--ef-emerald)" strokeWidth="2.5" className="ef-flow-line" />
        <polygon points="325,132 316,127 316,137" fill="var(--ef-emerald)" />
        <circle r="4" fill="var(--ef-emerald)" filter="url(#fig2-glow)">
          <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.35s" path="M 224 132 L 324 132" />
        </circle>
        <text x="273" y="114" textAnchor="middle" fill="var(--ef-emerald-text)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="650">Plaintext</text>
      </g>
      <g data-only="reveal">
        <path d="M 324 132 L 224 132" fill="none" stroke="var(--ef-sky)" strokeWidth="2.5" className="ef-flow-line" />
        <polygon points="223,132 232,127 232,137" fill="var(--ef-sky)" />
        <circle r="4" fill="var(--ef-sky)" filter="url(#fig2-glow)">
          <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.45s" path="M 324 132 L 224 132" />
        </circle>
        <text x="273" y="114" textAnchor="middle" fill="var(--ef-sky-text)" fontFamily="var(--ef-mono)" fontSize="10.5" fontWeight="650">Decrypt</text>
      </g>
    </g>

    
    <g data-dim-except="seal reveal">
      <path d="M 420 132 L 564 132" fill="none" stroke="var(--ef-stroke)" strokeWidth="2" opacity="0.45" />
      <g data-only="seal">
        <path d="M 420 132 L 564 132" fill="none" stroke="var(--ef-emerald)" strokeWidth="2.5" className="ef-flow-line" />
        <polygon points="565,132 556,127 556,137" fill="var(--ef-emerald)" />
        <circle r="4.2" fill="var(--ef-emerald)" filter="url(#fig2-glow)">
          <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.5s" path="M 420 132 L 564 132" />
        </circle>
        <g>
    <rect x="446" y="91" width="96" height="22" rx="11" fill="var(--ef-pill-bg)" stroke="var(--ef-emerald-border)" strokeWidth="1" />
    
    <text x="494" y="102.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-emerald-text)" fontFamily="var(--ef-mono)" fontSize="10" fontWeight="600" letterSpacing="0.01em">POST sealed</text>
  </g>
      </g>
      <g data-only="reveal">
        <path d="M 564 132 L 420 132" fill="none" stroke="var(--ef-sky)" strokeWidth="2.5" className="ef-flow-line" />
        <polygon points="419,132 428,127 428,137" fill="var(--ef-sky)" />
        <circle r="4.2" fill="var(--ef-sky)" filter="url(#fig2-glow)">
          <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.6s" path="M 564 132 L 420 132" />
        </circle>
        <g>
    <rect x="448" y="91" width="92" height="22" rx="11" fill="var(--ef-pill-bg)" stroke="var(--ef-sky-border)" strokeWidth="1" />
    
    <text x="494" y="102.5" textAnchor="middle" dominantBaseline="central" fill="var(--ef-sky-text)" fontFamily="var(--ef-mono)" fontSize="10" fontWeight="600" letterSpacing="0.01em">GET sealed</text>
  </g>
      </g>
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
