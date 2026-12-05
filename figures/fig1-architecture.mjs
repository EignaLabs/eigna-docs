import { isoBox, isoProject, polyPoints, svgPill } from "./iso-geo.mjs";

function renderLaptop() {
  // Base deck: anchored at back corner (118, 194), w=64 (right-down), d=76 (left-down), h=5
  const ox = 118;
  const oy = 194;
  const w = 64;
  const d = 76;
  const h = 5;

  const base = isoBox({
    ox,
    oy,
    w,
    d,
    h,
    topFill: "var(--ef-top-hi)",
    leftFill: "var(--ef-left)",
    rightFill: "var(--ef-right)",
    stroke: "var(--ef-stroke)",
    shadow: true,
  });

  // Recessed keyboard deck on top of base
  const kb = polyPoints([
    isoProject(ox, oy, 9, 8, h + 0.2),
    isoProject(ox, oy, 38, 8, h + 0.2),
    isoProject(ox, oy, 38, 68, h + 0.2),
    isoProject(ox, oy, 9, 68, h + 0.2),
  ]);

  // Subtle keyboard row lines
  const kbLines = [15, 22, 29, 35]
    .map((kx) => {
      const a = isoProject(ox, oy, kx, 11, h + 0.4);
      const b = isoProject(ox, oy, kx, 65, h + 0.4);
      return `<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" stroke="var(--ef-stroke-dim)" stroke-width="0.9" />`;
    })
    .join("");

  // Trackpad rectangle on front-right half of palm rest
  const tp = polyPoints([
    isoProject(ox, oy, 44, 24, h + 0.2),
    isoProject(ox, oy, 58, 24, h + 0.2),
    isoProject(ox, oy, 58, 52, h + 0.2),
    isoProject(ox, oy, 44, 52, h + 0.2),
  ]);

  // Open display lid hinged along back-left edge (x=0, y=0..76) tilted slightly back (dx=-10, dz=58)
  const lidBack = polyPoints([
    isoProject(ox, oy, -13, 0, h + 58),
    isoProject(ox, oy, -13, d, h + 58),
    isoProject(ox, oy, -3, d, h),
    isoProject(ox, oy, -3, 0, h),
  ]);

  const lidTopEdge = polyPoints([
    isoProject(ox, oy, -13, 0, h + 58),
    isoProject(ox, oy, -10, 0, h + 58),
    isoProject(ox, oy, -10, d, h + 58),
    isoProject(ox, oy, -13, d, h + 58),
  ]);

  const lidFront = polyPoints([
    isoProject(ox, oy, -10, 0, h + 58),
    isoProject(ox, oy, -10, d, h + 58),
    isoProject(ox, oy, 0, d, h),
    isoProject(ox, oy, 0, 0, h),
  ]);

  // Glowing inner screen inset inside lidFront
  const screen = polyPoints([
    isoProject(ox, oy, -8.8, 5, h + 53),
    isoProject(ox, oy, -8.8, d - 5, h + 53),
    isoProject(ox, oy, -1.2, d - 5, h + 5),
    isoProject(ox, oy, -1.2, 5, h + 5),
  ]);

  // Miniature chat UI bars inside screen so it unmistakably reads as an active app
  const sidebar = polyPoints([
    isoProject(ox, oy, -8.5, 53, h + 51),
    isoProject(ox, oy, -8.5, d - 6, h + 51),
    isoProject(ox, oy, -1.5, d - 6, h + 7),
    isoProject(ox, oy, -1.5, 53, h + 7),
  ]);

  const msg1 = polyPoints([
    isoProject(ox, oy, -7.2, 12, h + 44),
    isoProject(ox, oy, -7.2, 46, h + 44),
    isoProject(ox, oy, -6.0, 46, h + 37),
    isoProject(ox, oy, -6.0, 12, h + 37),
  ]);

  const msg2 = polyPoints([
    isoProject(ox, oy, -5.2, 18, h + 32),
    isoProject(ox, oy, -5.2, 46, h + 32),
    isoProject(ox, oy, -4.0, 46, h + 25),
    isoProject(ox, oy, -4.0, 18, h + 25),
  ]);

  const msg3 = polyPoints([
    isoProject(ox, oy, -3.2, 10, h + 20),
    isoProject(ox, oy, -3.2, 46, h + 20),
    isoProject(ox, oy, -2.1, 46, h + 13),
    isoProject(ox, oy, -2.1, 10, h + 13),
  ]);

  const lockDot = isoProject(ox, oy, -7.6, 62, h + 45);
  const portPt = isoProject(ox, oy, w, 12, h / 2);
  const portY = 224;

  return `<g class="ef-node" data-node="laptop">
    ${base}
    <polygon points="${kb}" fill="var(--ef-right)" stroke="var(--ef-stroke-dim)" stroke-width="0.8" />
    ${kbLines}
    <polygon points="${tp}" fill="var(--ef-left)" stroke="var(--ef-stroke-dim)" stroke-width="0.8" />
    <polygon points="${lidBack}" fill="var(--ef-right)" stroke="var(--ef-stroke)" stroke-width="1" stroke-linejoin="round" />
    <polygon points="${lidTopEdge}" fill="var(--ef-top-hi)" stroke="var(--ef-stroke)" stroke-width="0.9" stroke-linejoin="round" />
    <polygon points="${lidFront}" fill="var(--ef-left)" stroke="var(--ef-stroke)" stroke-width="1.15" stroke-linejoin="round" />
    <polygon points="${screen}" fill="url(#fig1-screen-grad)" stroke="var(--ef-emerald-border)" stroke-width="0.9" />
    <polygon points="${sidebar}" fill="var(--ef-emerald-soft)" opacity="0.7" />
    <polygon points="${msg1}" fill="var(--ef-emerald)" opacity="0.82" />
    <polygon points="${msg2}" fill="var(--ef-sky)" opacity="0.75" />
    <polygon points="${msg3}" fill="var(--ef-text-sub)" opacity="0.45" />
    <circle cx="${lockDot[0]}" cy="${lockDot[1]}" r="2.6" fill="var(--ef-emerald)" />

    <circle cx="${portPt[0]}" cy="${portY}" r="4.5" fill="var(--ef-card)" stroke="var(--ef-emerald)" stroke-width="1.6" />
    <line x1="${portPt[0] + 4.5}" y1="${portY}" x2="205" y2="${portY}" stroke="var(--ef-stroke)" stroke-width="2" />

    <text x="112" y="294" text-anchor="middle" fill="var(--ef-text)" font-family="var(--ef-sans)" font-size="15.5" font-weight="700">Eigna Bots</text>
    <text x="112" y="313" text-anchor="middle" fill="var(--ef-text-sub)" font-family="var(--ef-sans)" font-size="12" font-weight="500">Your Device</text>
    ${svgPill({
      cx: 112,
      cy: 340,
      w: 168,
      h: 24,
      text: "Trusted Client Gate",
      fill: "var(--ef-emerald-soft)",
      stroke: "var(--ef-emerald-border)",
      textFill: "var(--ef-emerald-text)",
      fontSize: 11,
      dotFill: "var(--ef-emerald)",
    })}
  </g>`;
}

function renderMonolithNode() {
  // Sealed private Eigna Model monolith tower inside top-right zone card (478..742, y 18..146)
  const ox = 536;
  const oy = 104;
  const plinth = isoBox({
    ox,
    oy,
    w: 44,
    d: 44,
    h: 7,
    topFill: "var(--ef-top)",
    leftFill: "var(--ef-left)",
    rightFill: "var(--ef-right)",
    stroke: "var(--ef-stroke)",
    shadow: true,
  });

  const tower = isoBox({
    ox,
    oy: oy - 7,
    w: 34,
    d: 34,
    h: 62,
    topFill: "var(--ef-top-hi)",
    leftFill: "var(--ef-left)",
    rightFill: "var(--ef-right)",
    stroke: "var(--ef-emerald-border)",
    ridge: "var(--ef-emerald)",
    strokeWidth: 1.25,
  });

  // Subtle Eigna stacked horizontal diamond slices on top face of monolith
  const topCenter = isoProject(ox, oy - 7, 17, 17, 62.5);
  const emblem = [-7, -2.5, 2, 6.5]
    .map((dy, idx) => {
      const halfW = idx === 1 || idx === 2 ? 12 : 8;
      const y = topCenter[1] + dy * 0.85;
      return `<polygon points="${topCenter[0]},${y - 1.6} ${topCenter[0] + halfW},${y} ${topCenter[0]},${y + 1.6} ${topCenter[0] - halfW},${y}" fill="var(--ef-emerald)" opacity="${idx === 1 || idx === 2 ? 0.95 : 0.65}" />`;
    })
    .join("");

  // Glowing emerald vertical seam down front crease
  const seamTop = isoProject(ox, oy - 7, 34, 34, 59);
  const seamBot = isoProject(ox, oy - 7, 34, 34, 5);

  return `<g class="ef-node" data-dim-except="private">
    <rect x="478" y="18" width="264" height="128" rx="12" fill="var(--ef-card)" stroke="var(--ef-emerald-border)" stroke-width="1.2" />
    <rect x="478" y="18" width="264" height="128" rx="12" fill="url(#fig1-emerald-tint)" data-only="private" />

    <g transform="translate(0, 4)">
      ${plinth}
      ${tower}
      ${emblem}
      <line x1="${seamTop[0]}" y1="${seamTop[1]}" x2="${seamBot[0]}" y2="${seamBot[1]}" stroke="var(--ef-emerald)" stroke-width="1.8" stroke-linecap="round" />

      <g transform="translate(572, 42)">
        <circle cx="0" cy="0" r="13.5" fill="var(--ef-card)" stroke="var(--ef-emerald)" stroke-width="1.5" />
        <path d="M -4 -1 V -4 A 4 4 0 0 1 4 -4 V -1" fill="none" stroke="var(--ef-emerald-text)" stroke-width="1.6" stroke-linecap="round" />
        <rect x="-5.5" y="-1" width="11" height="8" rx="2" fill="var(--ef-emerald)" />
      </g>
    </g>

    <text x="598" y="56" fill="var(--ef-text)" font-family="var(--ef-sans)" font-size="14.5" font-weight="700">Your Eigna Models</text>
    <text x="598" y="76" fill="var(--ef-text-sub)" font-family="var(--ef-sans)" font-size="12">Sealed private engine</text>
    <text x="598" y="94" fill="var(--ef-text-muted)" font-family="var(--ef-mono)" font-size="10.5">eigna://org/*/model/*</text>
    ${svgPill({
      cx: 656,
      cy: 121,
      w: 116,
      h: 22,
      text: "PQ Encrypted",
      fill: "var(--ef-emerald-soft)",
      stroke: "var(--ef-emerald-border)",
      textFill: "var(--ef-emerald-text)",
      fontSize: 10.5,
      dotFill: "var(--ef-emerald)",
    })}
  </g>`;
}

function renderBotBladesNode() {
  // Three physically separated isometric Bot VM + dedicated removable disk blades (Bot A, Bot B, Bot C)
  const bots = [
    { ox: 503, label: "Bot A", led: "var(--ef-sky)" },
    { ox: 543, label: "Bot B", led: "var(--ef-sky)" },
    { ox: 583, label: "Bot C", led: "var(--ef-sky)" },
  ];

  const blades = bots
    .map((b) => {
      const oy = 232;
      // Lower independent disk drive sled
      const disk = isoBox({
        ox: b.ox,
        oy,
        w: 16,
        d: 16,
        h: 10,
        topFill: "var(--ef-top)",
        leftFill: "var(--ef-left)",
        rightFill: "var(--ef-right)",
        stroke: "var(--ef-sky-border)",
        ridge: "var(--ef-sky)",
        strokeWidth: 1,
        shadow: true,
      });
      // Upper isolated compute blade sitting on its dedicated disk
      const vm = isoBox({
        ox: b.ox,
        oy: oy - 13,
        w: 16,
        d: 16,
        h: 28,
        topFill: "var(--ef-top-hi)",
        leftFill: "var(--ef-left)",
        rightFill: "var(--ef-right)",
        stroke: "var(--ef-stroke)",
        ridge: "var(--ef-ridge)",
        strokeWidth: 1.05,
      });
      const ledPt = isoProject(b.ox, oy - 13, 11, 16, 22);
      const slotA = isoProject(b.ox, oy, 3.5, 16, 5);
      const slotB = isoProject(b.ox, oy, 12.5, 16, 5);
      return `<g>
        ${disk}
        <line x1="${slotA[0]}" y1="${slotA[1]}" x2="${slotB[0]}" y2="${slotB[1]}" stroke="var(--ef-sky)" stroke-width="1.6" stroke-linecap="round" />
        ${vm}
        <circle cx="${ledPt[0]}" cy="${ledPt[1]}" r="2.2" fill="${b.led}" />
        <text x="${b.ox}" y="272" text-anchor="middle" fill="var(--ef-sky-text)" font-family="var(--ef-mono)" font-size="9.5" font-weight="650">${b.label}</text>
      </g>`;
    })
    .join("");

  return `<g class="ef-node" data-dim-except="acp">
    <rect x="478" y="160" width="264" height="128" rx="12" fill="var(--ef-card)" stroke="var(--ef-sky-border)" stroke-width="1.2" />
    <rect x="478" y="160" width="264" height="128" rx="12" fill="url(#fig1-sky-tint)" data-only="acp" />

    ${blades}

    <text x="610" y="196" fill="var(--ef-text)" font-family="var(--ef-sans)" font-size="14" font-weight="700">Isolated Bots</text>
    <text x="610" y="214" fill="var(--ef-text)" font-family="var(--ef-sans)" font-size="14" font-weight="700">&amp; Harnesses</text>
    <text x="610" y="234" fill="var(--ef-text-sub)" font-family="var(--ef-sans)" font-size="11.5">Separate isolated</text>
    <text x="610" y="249" fill="var(--ef-text-sub)" font-family="var(--ef-sans)" font-size="11.5">disks per Bot</text>
    ${svgPill({
      cx: 668,
      cy: 271,
      w: 118,
      h: 21,
      text: "Client Permission",
      fill: "var(--ef-sky-soft)",
      stroke: "var(--ef-sky-border)",
      textFill: "var(--ef-sky-text)",
      fontSize: 10,
    })}
  </g>`;
}

function renderPluginsNode() {
  const tiles = [
    { x: 492, label: "GitHub" },
    { x: 554, label: "Linear" },
    { x: 616, label: "Slack" },
    { x: 678, label: "DB" },
  ];

  const tileMarkup = tiles
    .map((t) => {
      return `<g>
        <rect x="${t.x}" y="362" width="54" height="34" rx="7" fill="var(--ef-surface-chip)" stroke="var(--ef-slate-border)" stroke-width="1.1" />
        <rect x="${t.x + 17}" y="357" width="20" height="5" rx="2" fill="var(--ef-slate)" opacity="0.65" />
        <text x="${t.x + 27}" y="380" text-anchor="middle" dominant-baseline="central" fill="var(--ef-text)" font-family="var(--ef-mono)" font-size="11" font-weight="650">${t.label}</text>
      </g>`;
    })
    .join("");

  return `<g class="ef-node" data-dim-except="mcp">
    <rect x="478" y="318" width="264" height="94" rx="12" fill="var(--ef-card)" stroke="var(--ef-slate-border)" stroke-width="1.2" />
    <rect x="478" y="318" width="264" height="94" rx="12" fill="url(#fig1-slate-tint)" data-only="mcp" />

    <text x="494" y="341" fill="var(--ef-text)" font-family="var(--ef-sans)" font-size="14" font-weight="700">External #plugins</text>
    <text x="728" y="341" text-anchor="end" fill="var(--ef-text-muted)" font-family="var(--ef-mono)" font-size="10.5">Scoped MCP</text>

    <line x1="494" y1="359" x2="730" y2="359" stroke="var(--ef-stroke-dim)" stroke-width="1.5" />
    ${tileMarkup}
  </g>`;
}

function renderConduits() {
  const pathPrivate = "M 210 224 L 244 224 Q 260 224 260 208 L 260 98 Q 260 82 276 82 L 478 82";
  const pathAcp = "M 210 224 L 478 224";
  const pathMcp = "M 210 224 L 244 224 Q 260 224 260 240 L 260 350 Q 260 366 276 366 L 478 366";

  const makePackets = (pathD, color, modeId) => `
    <g data-only="${modeId}">
      <path d="${pathD}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" class="ef-flow-line" />
      <circle r="4.2" fill="${color}" filter="url(#fig1-glow)">
        <animateMotion dur="2.1s" repeatCount="indefinite" begin="-0.3s" path="${pathD}" />
      </circle>
      <circle r="3.4" fill="${color}" opacity="0.8">
        <animateMotion dur="2.1s" repeatCount="indefinite" begin="-1.25s" path="${pathD}" />
      </circle>
    </g>`;

  return `<g>
    <!-- Origin hub -->
    <circle cx="210" cy="224" r="5" fill="var(--ef-card)" stroke="var(--ef-text-sub)" stroke-width="1.8" />

    <!-- Top Conduit: eigna:// PQ -->
    <g class="ef-path-group" data-dim-except="private">
      <path d="${pathPrivate}" fill="none" stroke="var(--ef-emerald)" stroke-width="2" stroke-opacity="0.38" />
      ${makePackets(pathPrivate, "var(--ef-emerald)", "private")}
      <circle cx="478" cy="82" r="4" fill="var(--ef-emerald)" />
      ${svgPill({
        cx: 368,
        cy: 82,
        w: 114,
        h: 26,
        text: "eigna:// PQ",
        fill: "var(--ef-pill-bg)",
        stroke: "var(--ef-emerald-border)",
        textFill: "var(--ef-emerald-text)",
        fontSize: 11.5,
        dotFill: "var(--ef-emerald)",
      })}
    </g>

    <!-- Middle Conduit: ACP -->
    <g class="ef-path-group" data-dim-except="acp">
      <path d="${pathAcp}" fill="none" stroke="var(--ef-sky)" stroke-width="2" stroke-opacity="0.38" />
      ${makePackets(pathAcp, "var(--ef-sky)", "acp")}
      <circle cx="478" cy="224" r="4" fill="var(--ef-sky)" />
      ${svgPill({
        cx: 368,
        cy: 224,
        w: 168,
        h: 26,
        text: "ACP · JSON-RPC 2.0",
        fill: "var(--ef-pill-bg)",
        stroke: "var(--ef-sky-border)",
        textFill: "var(--ef-sky-text)",
        fontSize: 11.5,
        dotFill: "var(--ef-sky)",
      })}
    </g>

    <!-- Dashed isolation divider separating private/client paths from external plugins -->
    <g>
      <line x1="274" y1="303" x2="742" y2="303" stroke="var(--ef-stroke)" stroke-width="1.2" stroke-dasharray="5 5" opacity="0.7" />
      <rect x="282" y="293" width="182" height="20" rx="6" fill="var(--ef-stage)" />
      <text x="373" y="303.5" text-anchor="middle" dominant-baseline="central" fill="var(--ef-text-muted)" font-family="var(--ef-mono)" font-size="9.5" font-weight="650" letter-spacing="0.06em">ISOLATION · NO VAULT KEYS</text>
    </g>

    <!-- Bottom Conduit: MCP -->
    <g class="ef-path-group" data-dim-except="mcp">
      <path d="${pathMcp}" fill="none" stroke="var(--ef-slate)" stroke-width="2" stroke-opacity="0.45" />
      ${makePackets(pathMcp, "var(--ef-slate-text)", "mcp")}
      <circle cx="478" cy="366" r="4" fill="var(--ef-slate)" />
      ${svgPill({
        cx: 368,
        cy: 366,
        w: 120,
        h: 26,
        text: "MCP · Scoped",
        fill: "var(--ef-pill-bg)",
        stroke: "var(--ef-slate-border)",
        textFill: "var(--ef-slate-text)",
        fontSize: 11.5,
        dotFill: "var(--ef-slate)",
      })}
    </g>
  </g>`;
}

export function buildFigure1() {
  const svgBody = `
    <defs>
      <linearGradient id="fig1-screen-grad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="var(--ef-emerald)" stop-opacity="0.22" />
        <stop offset="100%" stop-color="var(--ef-sky)" stop-opacity="0.08" />
      </linearGradient>
      <linearGradient id="fig1-emerald-tint" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="var(--ef-emerald)" stop-opacity="0.11" />
        <stop offset="100%" stop-color="var(--ef-emerald)" stop-opacity="0.02" />
      </linearGradient>
      <linearGradient id="fig1-sky-tint" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="var(--ef-sky)" stop-opacity="0.11" />
        <stop offset="100%" stop-color="var(--ef-sky)" stop-opacity="0.02" />
      </linearGradient>
      <linearGradient id="fig1-slate-tint" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="var(--ef-slate)" stop-opacity="0.11" />
        <stop offset="100%" stop-color="var(--ef-slate)" stop-opacity="0.02" />
      </linearGradient>
      <filter id="fig1-glow" x="-60%" y="-60%" width="220%" height="220%">
        <feGaussianBlur stdDeviation="2.5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
    ${renderConduits()}
    ${renderLaptop()}
    ${renderMonolithNode()}
    ${renderBotBladesNode()}
    ${renderPluginsNode()}
  `;

  return {
    id: "architecture",
    componentName: "FigureArchitecture",
    eyebrow: "FIG 01 · THREE-LAYER ARCHITECTURE",
    title: "How Eigna Connects",
    viewBox: "0 0 760 430",
    ariaLabel:
      "How Eigna Connects: Eigna Bots on your device routes traffic along three isolated paths: emerald eigna:// post-quantum encryption to your sealed private Eigna Models, sky ACP JSON-RPC 2.0 to isolated Bots and harnesses on separate disks, and slate scoped MCP to external plugins separated by an isolation boundary with zero vault key access.",
    modes: [
      {
        id: "private",
        label: "1. Private Model (eigna://)",
        tone: "emerald",
        status: "eigna:// PQ · Sealed",
        inspectorTitle: "Live Wire Inspector · Private Model Request",
        badges: [
          { text: "X25519 + ML-KEM-1024", tone: "emerald" },
          { text: "AES-256-GCM", tone: "emerald" },
          { text: "Ed25519 + ML-DSA-87", tone: "slate" },
        ],
        kind: "code",
        code: `POST https://api.eigna.ai/v1/chat/completions
Target:   eigna://org/acme/model/coding
Auth:     X-Eigna-PQ-Auth: eigna-pq1  |  PoP: Ed25519+ML-DSA-87
Envelope: { "v": 1, "suite": "eigna-v1", "ciphertext": "9f3a c81e 4b07 d2a1..." }`,
        note: "Prompts travel end-to-end encrypted directly into your sealed organization model runtime with zero cross-tenant exposure.",
      },
      {
        id: "acp",
        label: "2. Bot / Harness (ACP)",
        tone: "sky",
        status: "ACP · Permission Gate Active",
        inspectorTitle: "Live Wire Inspector · ACP Session Turn",
        badges: [
          { text: "ACP JSON-RPC 2.0", tone: "sky" },
          { text: "Isolated Bot Disk", tone: "sky" },
          { text: "Client Authority", tone: "slate" },
        ],
        kind: "code",
        code: `{
  "jsonrpc": "2.0", "id": 7,
  "method": "session/prompt",
  "params": { "bot": "Bot A (isolated disk)", "cwd": "/workspace/acme", "permissionGate": "required" }
}`,
        note: "Each Bot runs with its own dedicated isolated disk. Eigna Bots intercepts every file write or command via session/request_permission.",
      },
      {
        id: "mcp",
        label: "3. External Plugin (MCP)",
        tone: "slate",
        status: "MCP · Scoped Read-Only",
        inspectorTitle: "Live Wire Inspector · External #plugin Call",
        badges: [
          { text: "MCP Side-Port", tone: "slate" },
          { text: "Read-Only Scope", tone: "slate" },
          { text: "0 Vault Keys Exposed", tone: "emerald" },
        ],
        kind: "code",
        code: `{
  "jsonrpc": "2.0", "id": 14,
  "method": "tools/call",
  "params": { "plugin": "eigna://plugin/github", "tool": "list_open_issues", "scope": "read-only" }
}`,
        note: "External #plugins sit below the isolation boundary: they receive only allowlisted tool arguments and never see private keys or vault plaintext.",
      },
    ],
    svgBody,
  };
}
