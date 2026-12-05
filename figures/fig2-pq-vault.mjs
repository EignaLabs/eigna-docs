import { isoBox, isoCylinder, svgPill } from "./iso-geo.mjs";

function renderDeviceColumn() {
  return `<g class="ef-node" data-dim-except="seal reveal">
    <!-- Layered document shadow card -->
    <rect x="44" y="58" width="186" height="134" rx="10" fill="var(--ef-left)" stroke="var(--ef-stroke-dim)" stroke-width="1" />
    <!-- Primary readable document card -->
    <rect x="36" y="66" width="186" height="134" rx="10" fill="var(--ef-card)" stroke="var(--ef-emerald-border)" stroke-width="1.25" />
    <rect x="36" y="66" width="186" height="134" rx="10" fill="url(#fig2-sky-tint)" data-only="reveal" />

    <!-- Doc header bar -->
    <rect x="48" y="77" width="14" height="17" rx="2.5" fill="var(--ef-emerald-soft)" stroke="var(--ef-emerald)" stroke-width="1.1" />
    <line x1="51.5" y1="82.5" x2="58.5" y2="82.5" stroke="var(--ef-emerald)" stroke-width="1.2" stroke-linecap="round" />
    <line x1="51.5" y1="86.5" x2="58.5" y2="86.5" stroke="var(--ef-emerald)" stroke-width="1.2" stroke-linecap="round" />
    <line x1="51.5" y1="90.5" x2="56" y2="90.5" stroke="var(--ef-emerald)" stroke-width="1.2" stroke-linecap="round" />
    <text x="69" y="89" fill="var(--ef-text)" font-family="var(--ef-mono)" font-size="11.5" font-weight="650">Q4-board-memo.pdf</text>
    <line x1="48" y1="102" x2="210" y2="102" stroke="var(--ef-border-strong)" stroke-width="1" />

    <!-- Readable plaintext lines -->
    <text x="48" y="121" fill="var(--ef-text)" font-family="var(--ef-sans)" font-size="11.5" font-weight="600">Contract draft · Acme</text>
    <text x="48" y="139" fill="var(--ef-text-sub)" font-family="var(--ef-sans)" font-size="11">Q4 margin forecast: 68.4%</text>
    <text x="48" y="157" fill="var(--ef-text-sub)" font-family="var(--ef-sans)" font-size="11">Board approval memo</text>

    <!-- Document state chip -->
    <g data-only="seal cloud">
      ${svgPill({
        cx: 129,
        cy: 181,
        w: 158,
        h: 22,
        text: "Plaintext · Local Only",
        fill: "var(--ef-emerald-soft)",
        stroke: "var(--ef-emerald-border)",
        textFill: "var(--ef-emerald-text)",
        fontSize: 10.5,
      })}
    </g>
    <g data-only="reveal">
      ${svgPill({
        cx: 129,
        cy: 181,
        w: 162,
        h: 22,
        text: "Unlocked Locally Only",
        fill: "var(--ef-sky-soft)",
        stroke: "var(--ef-sky-border)",
        textFill: "var(--ef-sky-text)",
        fontSize: 10.5,
        dotFill: "var(--ef-sky)",
      })}
    </g>

    <!-- Hardware Passkey / Touch ID Badge -->
    <rect x="36" y="216" width="186" height="84" rx="10" fill="var(--ef-card)" stroke="var(--ef-stroke)" stroke-width="1.15" />
    <rect x="36" y="216" width="186" height="84" rx="10" fill="url(#fig2-sky-tint)" stroke="var(--ef-sky)" stroke-width="1.6" data-only="reveal" />

    <!-- Biometric Touch ID fingerprint icon -->
    <g transform="translate(68, 258)">
      <circle cx="0" cy="0" r="21" fill="var(--ef-sky-soft)" stroke="var(--ef-sky-border)" stroke-width="1.15" />
      <circle cx="0" cy="0" r="24.5" fill="none" stroke="var(--ef-sky)" stroke-width="1.4" class="ef-pulse" data-only="reveal" />
      <path d="M -9 4 V -2 A 9 9 0 0 1 9 -2 V 3" fill="none" stroke="var(--ef-sky-text)" stroke-width="1.5" stroke-linecap="round" opacity="0.65" />
      <path d="M -6 8 V -2 A 6 6 0 0 1 6 -2 V 6" fill="none" stroke="var(--ef-sky-text)" stroke-width="1.6" stroke-linecap="round" />
      <path d="M -3 10 V -1.5 A 3 3 0 0 1 3 -1.5 V 8" fill="none" stroke="var(--ef-sky-text)" stroke-width="1.6" stroke-linecap="round" />
      <line x1="0" y1="0" x2="0" y2="9.5" stroke="var(--ef-sky-text)" stroke-width="1.6" stroke-linecap="round" />
    </g>

    <text x="100" y="241" fill="var(--ef-text)" font-family="var(--ef-sans)" font-size="12.5" font-weight="700">Touch ID / Passkey</text>
    <text x="100" y="259" fill="var(--ef-sky-text)" font-family="var(--ef-mono)" font-size="10.5" font-weight="600">WebAuthn UV: req</text>
    <text x="100" y="277" fill="var(--ef-text-muted)" font-family="var(--ef-mono)" font-size="10">eigna_pq1_... key</text>

    <!-- Bottom guarantee pill -->
    ${svgPill({
      cx: 129,
      cy: 338,
      w: 184,
      h: 26,
      text: "Private Key stays local",
      fill: "var(--ef-emerald-soft)",
      stroke: "var(--ef-emerald-border)",
      textFill: "var(--ef-emerald-text)",
      fontSize: 11,
      dotFill: "var(--ef-emerald)",
    })}
  </g>`;
}

function renderSealCapsuleColumn() {
  // Center isometric PQ encryption capsule (centered at 370)
  const ox = 370;
  const oy = 166;
  const basePlate = isoBox({
    ox,
    oy,
    w: 44,
    d: 44,
    h: 9,
    topFill: "var(--ef-top)",
    leftFill: "var(--ef-left)",
    rightFill: "var(--ef-right)",
    stroke: "var(--ef-stroke)",
    shadow: true,
  });

  const chamber = isoBox({
    ox,
    oy: oy - 11,
    w: 36,
    d: 36,
    h: 46,
    topFill: "var(--ef-top-hi)",
    leftFill: "var(--ef-left)",
    rightFill: "var(--ef-right)",
    stroke: "var(--ef-emerald-border)",
    ridge: "var(--ef-emerald)",
    strokeWidth: 1.3,
  });

  return `<g class="ef-node" data-dim-except="seal reveal">
    ${basePlate}
    ${chamber}

    <!-- Luminous lock badge on chamber top -->
    <g transform="translate(370, 122)">
      <circle cx="0" cy="0" r="18" fill="var(--ef-card)" stroke="var(--ef-emerald)" stroke-width="1.6" />
      <circle cx="0" cy="0" r="18" fill="var(--ef-card)" stroke="var(--ef-sky)" stroke-width="1.8" data-only="reveal" />
      <path d="M -5.5 -1 V -5.5 A 5.5 5.5 0 0 1 5.5 -5.5 V -1" fill="none" stroke="var(--ef-emerald-text)" stroke-width="2" stroke-linecap="round" data-only="seal cloud" />
      <path d="M -5.5 -1 V -5.5 A 5.5 5.5 0 0 1 5.5 -5.5 V -3" fill="none" stroke="var(--ef-sky-text)" stroke-width="2" stroke-linecap="round" data-only="reveal" />
      <rect x="-7.5" y="-1" width="15" height="10.5" rx="2.5" fill="var(--ef-emerald)" data-only="seal cloud" />
      <rect x="-7.5" y="-1" width="15" height="10.5" rx="2.5" fill="var(--ef-sky)" data-only="reveal" />
      <circle cx="0" cy="4.2" r="1.6" fill="var(--ef-card)" />
    </g>

    <text x="370" y="232" text-anchor="middle" fill="var(--ef-text)" font-family="var(--ef-sans)" font-size="14.5" font-weight="700">Client-Side Seal</text>

    ${svgPill({
      cx: 370,
      cy: 260,
      w: 164,
      h: 24,
      text: "X25519 + ML-KEM-1024",
      fill: "var(--ef-card)",
      stroke: "var(--ef-emerald-border)",
      textFill: "var(--ef-emerald-text)",
      fontSize: 10.5,
    })}

    ${svgPill({
      cx: 370,
      cy: 290,
      w: 164,
      h: 24,
      text: "AES-256-GCM · ML-DSA",
      fill: "var(--ef-card)",
      stroke: "var(--ef-border-strong)",
      textFill: "var(--ef-text-sub)",
      fontSize: 10.5,
    })}

    <g data-only="seal cloud">
      ${svgPill({
        cx: 370,
        cy: 338,
        w: 164,
        h: 26,
        text: "Doc → 9f3a c81e...",
        fill: "var(--ef-pill-bg)",
        stroke: "var(--ef-emerald-border)",
        textFill: "var(--ef-emerald-text)",
        fontSize: 11,
      })}
    </g>
    <g data-only="reveal">
      ${svgPill({
        cx: 370,
        cy: 338,
        w: 164,
        h: 26,
        text: "9f3a c81e... → Doc",
        fill: "var(--ef-pill-bg)",
        stroke: "var(--ef-sky-border)",
        textFill: "var(--ef-sky-text)",
        fontSize: 11,
      })}
    </g>
  </g>`;
}

function renderCloudDbColumn() {
  // 3-tier isometric Cloud Database cylinder stack (cx=628)
  const tier3 = isoCylinder({
    cx: 628,
    cy: 176,
    rx: 56,
    ry: 18,
    h: 22,
    bodyFill: "url(#fig2-cyl-grad)",
    topFill: "var(--ef-top)",
    stroke: "var(--ef-stroke)",
    shadow: true,
  });
  const tier2 = isoCylinder({
    cx: 628,
    cy: 147,
    rx: 56,
    ry: 18,
    h: 22,
    bodyFill: "url(#fig2-cyl-grad)",
    topFill: "var(--ef-top)",
    stroke: "var(--ef-stroke)",
  });
  const tier1 = isoCylinder({
    cx: 628,
    cy: 118,
    rx: 56,
    ry: 18,
    h: 22,
    bodyFill: "url(#fig2-cyl-grad)",
    topFill: "var(--ef-top-hi)",
    stroke: "var(--ef-slate-border)",
  });

  return `<g class="ef-node" data-dim-except="seal cloud reveal">
    <!-- Highlight frame intensifies in Mode 2 (What Eigna DB Sees) -->
    <rect x="514" y="18" width="228" height="364" rx="14" fill="var(--ef-card)" stroke="var(--ef-border-strong)" stroke-width="1.2" />
    <rect x="514" y="18" width="228" height="364" rx="14" fill="url(#fig2-slate-tint)" stroke="var(--ef-amber-border)" stroke-width="1.6" data-only="cloud" />

    <text x="628" y="42" text-anchor="middle" fill="var(--ef-text-muted)" font-family="var(--ef-mono)" font-size="10.5" font-weight="650" letter-spacing="0.06em">EIGNA CLOUD DB · BLIND</text>

    ${tier3}
    ${tier2}
    ${tier1}

    <!-- Subtle LED indicator strips on database tiers -->
    <circle cx="592" cy="116" r="2.3" fill="var(--ef-slate)" />
    <circle cx="601" cy="118" r="2.3" fill="var(--ef-emerald)" opacity="0.8" />
    <circle cx="592" cy="145" r="2.3" fill="var(--ef-slate)" />
    <circle cx="601" cy="147" r="2.3" fill="var(--ef-slate)" opacity="0.6" />
    <circle cx="592" cy="174" r="2.3" fill="var(--ef-slate)" />
    <circle cx="601" cy="176" r="2.3" fill="var(--ef-slate)" opacity="0.6" />

    <!-- Opaque ciphertext block plaque -->
    <rect x="530" y="216" width="196" height="84" rx="10" fill="var(--ef-stage)" stroke="var(--ef-slate-border)" stroke-width="1.15" />
    <rect x="530" y="216" width="196" height="84" rx="10" fill="none" stroke="var(--ef-amber)" stroke-width="1.5" data-only="cloud" />

    <text x="542" y="234" fill="var(--ef-text-muted)" font-family="var(--ef-mono)" font-size="9.5" font-weight="650" letter-spacing="0.05em">CIPHERTEXT BLOCKS</text>
    <text x="714" y="234" text-anchor="end" fill="var(--ef-amber-text)" font-family="var(--ef-mono)" font-size="9.5" font-weight="650">0 B CLEAR</text>
    <line x1="542" y1="242" x2="714" y2="242" stroke="var(--ef-border-strong)" stroke-width="1" />

    <text x="628" y="259" text-anchor="middle" fill="var(--ef-slate-text)" font-family="var(--ef-mono)" font-size="11.5" font-weight="550">9f3a c81e 4b07 d2a1</text>
    <text x="628" y="276" text-anchor="middle" fill="var(--ef-slate-text)" font-family="var(--ef-mono)" font-size="11.5" font-weight="550">7e04 b19c f652 0a83</text>
    <text x="628" y="292" text-anchor="middle" fill="var(--ef-text-muted)" font-family="var(--ef-mono)" font-size="11">3d88 e1f0 94ab 6c21</text>

    <!-- Bottom blind storage stamp -->
    ${svgPill({
      cx: 628,
      cy: 338,
      w: 196,
      h: 26,
      text: "Eigna sees ciphertext only",
      fill: "var(--ef-slate-soft)",
      stroke: "var(--ef-slate-border)",
      textFill: "var(--ef-slate-text)",
      fontSize: 10.5,
      dotFill: "var(--ef-amber)",
    })}
  </g>`;
}

function renderZoneBackdrops() {
  return `<g>
    <!-- Local Device Trust Zone Boundary Container -->
    <rect x="18" y="18" width="450" height="364" rx="14" fill="none" stroke="var(--ef-emerald-border)" stroke-width="1.2" stroke-dasharray="6 5" opacity="0.7" />
    <text x="36" y="42" fill="var(--ef-emerald-text)" font-family="var(--ef-mono)" font-size="10.5" font-weight="650" letter-spacing="0.06em">YOUR DEVICE · LOCAL KEY ONLY</text>

    <!-- Trust boundary dashed wire divider -->
    <line x1="494" y1="22" x2="494" y2="378" stroke="var(--ef-stroke)" stroke-width="1.25" stroke-dasharray="5 5" opacity="0.7" />
  </g>`;
}

function renderConduitOverlay() {
  const pathLeftFwd = "M 224 132 L 324 132";
  const pathLeftRev = "M 324 132 L 224 132";
  const pathRightFwd = "M 420 132 L 564 132";
  const pathRightRev = "M 564 132 L 420 132";

  return `<g>
    <!-- Conduit 1: Device <-> Seal Capsule -->
    <g data-dim-except="seal reveal">
      <path d="${pathLeftFwd}" fill="none" stroke="var(--ef-stroke)" stroke-width="2" opacity="0.45" />
      <g data-only="seal">
        <path d="${pathLeftFwd}" fill="none" stroke="var(--ef-emerald)" stroke-width="2.5" class="ef-flow-line" />
        <polygon points="325,132 316,127 316,137" fill="var(--ef-emerald)" />
        <circle r="4" fill="var(--ef-emerald)" filter="url(#fig2-glow)">
          <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.35s" path="${pathLeftFwd}" />
        </circle>
        <text x="273" y="114" text-anchor="middle" fill="var(--ef-emerald-text)" font-family="var(--ef-mono)" font-size="10.5" font-weight="650">Plaintext</text>
      </g>
      <g data-only="reveal">
        <path d="${pathLeftRev}" fill="none" stroke="var(--ef-sky)" stroke-width="2.5" class="ef-flow-line" />
        <polygon points="223,132 232,127 232,137" fill="var(--ef-sky)" />
        <circle r="4" fill="var(--ef-sky)" filter="url(#fig2-glow)">
          <animateMotion dur="1.5s" repeatCount="indefinite" begin="-0.45s" path="${pathLeftRev}" />
        </circle>
        <text x="273" y="114" text-anchor="middle" fill="var(--ef-sky-text)" font-family="var(--ef-mono)" font-size="10.5" font-weight="650">Decrypt</text>
      </g>
    </g>

    <!-- Conduit 2: Seal Capsule <-> Cloud DB (painted on top so pill & arrow never clip!) -->
    <g data-dim-except="seal reveal">
      <path d="${pathRightFwd}" fill="none" stroke="var(--ef-stroke)" stroke-width="2" opacity="0.45" />
      <g data-only="seal">
        <path d="${pathRightFwd}" fill="none" stroke="var(--ef-emerald)" stroke-width="2.5" class="ef-flow-line" />
        <polygon points="565,132 556,127 556,137" fill="var(--ef-emerald)" />
        <circle r="4.2" fill="var(--ef-emerald)" filter="url(#fig2-glow)">
          <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.5s" path="${pathRightFwd}" />
        </circle>
        ${svgPill({
          cx: 494,
          cy: 102,
          w: 96,
          h: 22,
          text: "POST sealed",
          fill: "var(--ef-pill-bg)",
          stroke: "var(--ef-emerald-border)",
          textFill: "var(--ef-emerald-text)",
          fontSize: 10,
        })}
      </g>
      <g data-only="reveal">
        <path d="${pathRightRev}" fill="none" stroke="var(--ef-sky)" stroke-width="2.5" class="ef-flow-line" />
        <polygon points="419,132 428,127 428,137" fill="var(--ef-sky)" />
        <circle r="4.2" fill="var(--ef-sky)" filter="url(#fig2-glow)">
          <animateMotion dur="1.8s" repeatCount="indefinite" begin="-0.6s" path="${pathRightRev}" />
        </circle>
        ${svgPill({
          cx: 494,
          cy: 102,
          w: 92,
          h: 22,
          text: "GET sealed",
          fill: "var(--ef-pill-bg)",
          stroke: "var(--ef-sky-border)",
          textFill: "var(--ef-sky-text)",
          fontSize: 10,
        })}
      </g>
    </g>
  </g>`;
}

export function buildFigure2() {
  const svgBody = `
    <defs>
      <linearGradient id="fig2-cyl-grad" x1="0%" y1="0%" x2="100%" y2="0%">
        <stop offset="0%" stop-color="var(--ef-left)" />
        <stop offset="45%" stop-color="var(--ef-top-hi)" />
        <stop offset="100%" stop-color="var(--ef-right)" />
      </linearGradient>
      <linearGradient id="fig2-sky-tint" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="var(--ef-sky)" stop-opacity="0.12" />
        <stop offset="100%" stop-color="var(--ef-sky)" stop-opacity="0.02" />
      </linearGradient>
      <linearGradient id="fig2-slate-tint" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="var(--ef-amber)" stop-opacity="0.1" />
        <stop offset="100%" stop-color="var(--ef-slate)" stop-opacity="0.03" />
      </linearGradient>
      <filter id="fig2-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    ${renderZoneBackdrops()}
    ${renderDeviceColumn()}
    ${renderSealCapsuleColumn()}
    ${renderCloudDbColumn()}
    ${renderConduitOverlay()}
  `;

  return {
    id: "pq-vault",
    componentName: "FigurePqVault",
    eyebrow: "FIG 02 · ZERO-KNOWLEDGE VAULT",
    title: "Zero-Knowledge Vault & Passkey Custody",
    viewBox: "0 0 760 400",
    ariaLabel:
      "Zero-Knowledge Vault and Passkey Custody: Plaintext documents like Q4-board-memo.pdf encrypt locally on your device inside a post-quantum X25519 plus ML-KEM-1024 and AES-256-GCM seal while private keys remain behind WebAuthn Passkey verification. Eigna Cloud DB persists opaque hex ciphertext only and holds zero bytes of plaintext.",
    modes: [
      {
        id: "seal",
        label: "1. Seal & Upload",
        tone: "emerald",
        status: "Encrypted Locally → Blind Upload",
        inspectorTitle: "Live Payload Inspector · POST /v1/vault/records",
        badges: [
          { text: "X25519 + ML-KEM-1024", tone: "emerald" },
          { text: "AES-256-GCM", tone: "emerald" },
          { text: "Private Key: Local Only", tone: "slate" },
        ],
        kind: "split",
        left: {
          label: "On Your Device (Before Upload)",
          tone: "emerald",
          segments: [
            { text: "File: " },
            { text: "Q4-board-memo.pdf", tone: "emerald" },
            { text: "\nContent: Contract draft · Acme · Margin 68.4%\nAction: Sealed locally in client RAM before upload" },
          ],
        },
        right: {
          label: "Sent to POST /v1/vault/records",
          tone: "slate",
          segments: [
            { text: '{ "uri": "eigna://vault/vlt-org-primary",\n  "suite": "eigna-v1", "kem_ct": "mL8k...2q==",\n  "ciphertext": "' },
            { text: "9f3a c81e 4b07 d2a1...", tone: "amber" },
            { text: '" }' },
          ],
        },
        note: "Encryption finishes before the request touches the network. Private keys are never serialized or sent to Eigna.",
      },
      {
        id: "cloud",
        label: "2. What Eigna DB Sees",
        tone: "amber",
        status: "0 Bytes Plaintext on Server",
        inspectorTitle: "Live Storage Inspector · Eigna Cloud DB Row",
        badges: [
          { text: "0 Bytes Plaintext", tone: "amber" },
          { text: "Server Can Decrypt: NO", tone: "amber" },
          { text: "Opaque Envelope", tone: "slate" },
        ],
        kind: "code",
        code: `record_id:           "rec_01j9vault001"
vault_uri:           "eigna://vault/vlt-org-primary"
ciphertext:          "9f3a c81e 4b07 d2a1 7e04 b19c f652 0a83 3d88 e1f0 94ab 6c21..."
private_key_stored:  false   // Eigna servers hold 0 bytes of plaintext`,
        note: "Even with full database access, Eigna stores only authenticated ciphertext bytes and public verification fingerprints.",
      },
      {
        id: "reveal",
        label: "3. Passkey Reveal Locally",
        tone: "sky",
        status: "WebAuthn UV Required · Local Decrypt",
        inspectorTitle: "Live Custody Inspector · Passkey Local Unlock",
        badges: [
          { text: "userVerification: required", tone: "sky" },
          { text: "Decrypt: Device RAM Only", tone: "sky" },
          { text: "Auto-Zeroize on Lock", tone: "emerald" },
        ],
        kind: "code",
        code: `1. WebAuthn Passkey prompt → Touch ID / Hardware Key verified (userVerification: "required")
2. GET /v1/vault/records/rec_01j9vault001 → downloads opaque ciphertext to your device
3. Decrypted strictly in local device memory → "Q4-board-memo.pdf" revealed & zeroized on idle`,
        note: "Background scripts or remote servers cannot unlock vault records without a fresh live biometric or hardware Passkey assertion.",
      },
    ],
    svgBody,
  };
}
