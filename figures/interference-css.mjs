// Shared Interference-tuned stylesheet for Eigna interactive architecture figures.
// Synced to root style.css for Mintlify and embedded in standalone HTML verification previews.

export const INTERFERENCE_CSS = `
.ef-root {
  --ef-page: #0b0c10;
  --ef-card: #101218;
  --ef-stage: #0c0e14;
  --ef-panel: #0d1017;
  --ef-border: rgba(255, 255, 255, 0.09);
  --ef-border-strong: rgba(255, 255, 255, 0.16);
  --ef-grid-dot: rgba(255, 255, 255, 0.06);
  --ef-shadow: rgba(0, 0, 0, 0.48);

  --ef-top: #232836;
  --ef-top-hi: #2a3142;
  --ef-left: #171b26;
  --ef-right: #11141d;
  --ef-stroke: #3b4459;
  --ef-stroke-dim: #282f40;
  --ef-ridge: rgba(255, 255, 255, 0.22);

  --ef-text: #f1f5f9;
  --ef-text-sub: #94a3b8;
  --ef-text-muted: #64748b;

  --ef-pill-bg: #151924;
  --ef-pill-border: rgba(255, 255, 255, 0.14);
  --ef-surface-chip: #151a25;

  --ef-emerald: #10b981;
  --ef-emerald-text: #34d399;
  --ef-emerald-soft: rgba(16, 185, 129, 0.14);
  --ef-emerald-border: rgba(16, 185, 129, 0.45);

  --ef-sky: #38bdf8;
  --ef-sky-text: #7dd3fc;
  --ef-sky-soft: rgba(56, 189, 248, 0.14);
  --ef-sky-border: rgba(56, 189, 248, 0.45);

  --ef-amber: #f59e0b;
  --ef-amber-text: #fbbf24;
  --ef-amber-soft: rgba(245, 158, 11, 0.15);
  --ef-amber-border: rgba(245, 158, 11, 0.48);

  --ef-slate: #94a3b8;
  --ef-slate-text: #cbd5e1;
  --ef-slate-soft: rgba(148, 163, 184, 0.14);
  --ef-slate-border: rgba(148, 163, 184, 0.42);

  --ef-red: #ef4444;
  --ef-red-text: #f87171;
  --ef-red-soft: rgba(239, 68, 68, 0.15);
  --ef-red-border: rgba(239, 68, 68, 0.5);

  --ef-sans: ui-sans-serif, -apple-system, BlinkMacSystemFont, "Inter", "Segoe UI", sans-serif;
  --ef-mono: ui-monospace, "SF Mono", SFMono-Regular, Menlo, Consolas, monospace;

  color-scheme: dark;
  font-family: var(--ef-sans);
  color: var(--ef-text);
  margin: 28px 0 34px;
}

.ef-root[data-theme="light"] {
  --ef-page: #f7f8fa;
  --ef-card: #ffffff;
  --ef-stage: #f8fafc;
  --ef-panel: #f1f5f9;
  --ef-border: #e2e8f0;
  --ef-border-strong: #cbd5e1;
  --ef-grid-dot: rgba(15, 23, 42, 0.08);
  --ef-shadow: rgba(15, 23, 42, 0.11);

  --ef-top: #ffffff;
  --ef-top-hi: #f8fafc;
  --ef-left: #edf2f7;
  --ef-right: #dde5ef;
  --ef-stroke: #94a3b8;
  --ef-stroke-dim: #cbd5e1;
  --ef-ridge: rgba(255, 255, 255, 0.95);

  --ef-text: #0f172a;
  --ef-text-sub: #475569;
  --ef-text-muted: #64748b;

  --ef-pill-bg: #ffffff;
  --ef-pill-border: #cbd5e1;
  --ef-surface-chip: #ffffff;

  --ef-emerald: #059669;
  --ef-emerald-text: #047857;
  --ef-emerald-soft: rgba(16, 185, 129, 0.11);
  --ef-emerald-border: rgba(5, 150, 105, 0.42);

  --ef-sky: #0284c7;
  --ef-sky-text: #0369a1;
  --ef-sky-soft: rgba(14, 165, 233, 0.11);
  --ef-sky-border: rgba(2, 132, 199, 0.42);

  --ef-amber: #d97706;
  --ef-amber-text: #b45309;
  --ef-amber-soft: rgba(245, 158, 11, 0.12);
  --ef-amber-border: rgba(217, 119, 6, 0.45);

  --ef-slate: #475569;
  --ef-slate-text: #334155;
  --ef-slate-soft: rgba(100, 116, 139, 0.11);
  --ef-slate-border: rgba(71, 85, 105, 0.38);

  --ef-red: #dc2626;
  --ef-red-text: #b91c1c;
  --ef-red-soft: rgba(239, 68, 68, 0.1);
  --ef-red-border: rgba(220, 38, 38, 0.45);

  color-scheme: light;
}

.ef-card {
  margin: 0;
  background: var(--ef-card);
  border: 1px solid var(--ef-border);
  border-radius: 14px;
  overflow: hidden;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.04), 0 12px 32px -18px rgba(0, 0, 0, 0.45);
}

.ef-root[data-theme="light"] .ef-card {
  box-shadow: 0 1px 2px rgba(15, 23, 42, 0.05), 0 10px 28px -16px rgba(15, 23, 42, 0.12);
}

.ef-header {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 20px 14px;
  border-bottom: 1px solid var(--ef-border);
  flex-wrap: wrap;
}

.ef-title-wrap {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}

.ef-eyebrow {
  font-family: var(--ef-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--ef-text-muted);
  line-height: 1.2;
}

.ef-title {
  font-size: 16px;
  font-weight: 650;
  letter-spacing: -0.015em;
  color: var(--ef-text);
  line-height: 1.25;
}

.ef-status-pill {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 5px 10px;
  border-radius: 999px;
  font-family: var(--ef-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
  white-space: nowrap;
  border: 1px solid var(--ef-border-strong);
  background: var(--ef-pill-bg);
  color: var(--ef-text);
  transition: border-color 180ms ease, background-color 180ms ease, color 180ms ease;
}

.ef-status-pill[data-tone="emerald"] {
  border-color: var(--ef-emerald-border);
  background: var(--ef-emerald-soft);
  color: var(--ef-emerald-text);
}

.ef-status-pill[data-tone="sky"] {
  border-color: var(--ef-sky-border);
  background: var(--ef-sky-soft);
  color: var(--ef-sky-text);
}

.ef-status-pill[data-tone="amber"] {
  border-color: var(--ef-amber-border);
  background: var(--ef-amber-soft);
  color: var(--ef-amber-text);
}

.ef-status-pill[data-tone="slate"] {
  border-color: var(--ef-slate-border);
  background: var(--ef-slate-soft);
  color: var(--ef-slate-text);
}

.ef-status-pill[data-tone="red"] {
  border-color: var(--ef-red-border);
  background: var(--ef-red-soft);
  color: var(--ef-red-text);
}

.ef-status-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: currentColor;
  flex: none;
}

.ef-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 12px 20px;
  border-bottom: 1px solid var(--ef-border);
  background: var(--ef-panel);
}

.ef-tab {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 36px;
  padding: 6px 12px;
  border-radius: 8px;
  border: 1px solid var(--ef-border-strong);
  background: var(--ef-card);
  color: var(--ef-text-sub);
  font-family: var(--ef-sans);
  font-size: 12.5px;
  font-weight: 550;
  line-height: 1.2;
  cursor: pointer;
  transition: border-color 160ms ease, background-color 160ms ease, color 160ms ease, box-shadow 160ms ease;
}

.ef-tab:hover {
  color: var(--ef-text);
  border-color: var(--ef-text-muted);
}

.ef-tab:focus-visible {
  outline: 2px solid var(--ef-sky);
  outline-offset: 2px;
}

.ef-tab-dot {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  flex: none;
  opacity: 0.55;
}

.ef-tab[data-tone="emerald"] .ef-tab-dot { background: var(--ef-emerald); }
.ef-tab[data-tone="sky"] .ef-tab-dot { background: var(--ef-sky); }
.ef-tab[data-tone="amber"] .ef-tab-dot { background: var(--ef-amber); }
.ef-tab[data-tone="slate"] .ef-tab-dot { background: var(--ef-slate); }
.ef-tab[data-tone="red"] .ef-tab-dot { background: var(--ef-red); }

.ef-tab[data-active="true"] {
  color: var(--ef-text);
  font-weight: 600;
}

.ef-tab[data-active="true"] .ef-tab-dot { opacity: 1; }

.ef-tab[data-active="true"][data-tone="emerald"] {
  border-color: var(--ef-emerald-border);
  background: var(--ef-emerald-soft);
  color: var(--ef-emerald-text);
}

.ef-tab[data-active="true"][data-tone="sky"] {
  border-color: var(--ef-sky-border);
  background: var(--ef-sky-soft);
  color: var(--ef-sky-text);
}

.ef-tab[data-active="true"][data-tone="amber"] {
  border-color: var(--ef-amber-border);
  background: var(--ef-amber-soft);
  color: var(--ef-amber-text);
}

.ef-tab[data-active="true"][data-tone="slate"] {
  border-color: var(--ef-slate-border);
  background: var(--ef-slate-soft);
  color: var(--ef-slate-text);
}

.ef-tab[data-active="true"][data-tone="red"] {
  border-color: var(--ef-red-border);
  background: var(--ef-red-soft);
  color: var(--ef-red-text);
}

.ef-stage {
  position: relative;
  background: var(--ef-stage);
  background-image: radial-gradient(circle, var(--ef-grid-dot) 1px, transparent 1px);
  background-size: 20px 20px;
  padding: 14px 16px 12px;
  outline: none;
  cursor: pointer;
  user-select: none;
}

.ef-stage:focus-visible {
  box-shadow: inset 0 0 0 2px var(--ef-sky);
}

.ef-svg {
  display: block;
  width: 100%;
  height: auto;
  max-width: 100%;
  overflow: visible;
}

.ef-node,
.ef-path-group,
[data-dim-except] {
  transition: opacity 240ms ease;
}

[data-only] {
  opacity: 0;
  pointer-events: none;
  transition: opacity 220ms ease;
}

.ef-card[data-mode="private"] [data-dim-except]:not([data-dim-except~="private"]),
.ef-card[data-mode="acp"] [data-dim-except]:not([data-dim-except~="acp"]),
.ef-card[data-mode="mcp"] [data-dim-except]:not([data-dim-except~="mcp"]),
.ef-card[data-mode="seal"] [data-dim-except]:not([data-dim-except~="seal"]),
.ef-card[data-mode="cloud"] [data-dim-except]:not([data-dim-except~="cloud"]),
.ef-card[data-mode="reveal"] [data-dim-except]:not([data-dim-except~="reveal"]),
.ef-card[data-mode="eigna"] [data-dim-except]:not([data-dim-except~="eigna"]),
.ef-card[data-mode="masked"] [data-dim-except]:not([data-dim-except~="masked"]),
.ef-card[data-mode="blocked"] [data-dim-except]:not([data-dim-except~="blocked"]) {
  opacity: 0.36;
}

.ef-card[data-mode="private"] [data-only~="private"],
.ef-card[data-mode="acp"] [data-only~="acp"],
.ef-card[data-mode="mcp"] [data-only~="mcp"],
.ef-card[data-mode="seal"] [data-only~="seal"],
.ef-card[data-mode="cloud"] [data-only~="cloud"],
.ef-card[data-mode="reveal"] [data-only~="reveal"],
.ef-card[data-mode="eigna"] [data-only~="eigna"],
.ef-card[data-mode="masked"] [data-only~="masked"],
.ef-card[data-mode="blocked"] [data-only~="blocked"] {
  opacity: 1;
}

@keyframes ef-flow-fwd {
  from { stroke-dashoffset: 36; }
  to { stroke-dashoffset: 0; }
}

@keyframes ef-flow-rev {
  from { stroke-dashoffset: 0; }
  to { stroke-dashoffset: 36; }
}

@keyframes ef-ring-pulse {
  0%, 100% { opacity: 0.25; }
  50% { opacity: 0.9; }
}

.ef-flow-line {
  stroke-dasharray: 8 10;
  animation: ef-flow-fwd 1.35s linear infinite;
}

.ef-flow-line-rev {
  stroke-dasharray: 8 10;
  animation: ef-flow-rev 1.35s linear infinite;
}

.ef-pulse {
  animation: ef-ring-pulse 2s ease-in-out infinite;
}

.ef-card[data-mode="blocked"] .ef-muted-when-blocked {
  opacity: 0.28;
  transition: opacity 220ms ease;
}

.ef-card[data-mode="masked"] .ef-muted-when-masked {
  opacity: 0.38;
  transition: opacity 220ms ease;
}

.ef-inspector {
  border-top: 1px solid var(--ef-border);
  background: var(--ef-panel);
  padding: 14px 20px 16px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.ef-inspector-bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  flex-wrap: wrap;
}

.ef-inspector-title {
  font-family: var(--ef-mono);
  font-size: 11px;
  font-weight: 650;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ef-text-muted);
}

.ef-inspector-badges {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

.ef-badge {
  display: inline-flex;
  align-items: center;
  padding: 3px 8px;
  border-radius: 6px;
  font-family: var(--ef-mono);
  font-size: 11px;
  font-weight: 550;
  border: 1px solid var(--ef-border-strong);
  background: var(--ef-card);
  color: var(--ef-text-sub);
}

.ef-badge[data-tone="emerald"] {
  border-color: var(--ef-emerald-border);
  background: var(--ef-emerald-soft);
  color: var(--ef-emerald-text);
}

.ef-badge[data-tone="sky"] {
  border-color: var(--ef-sky-border);
  background: var(--ef-sky-soft);
  color: var(--ef-sky-text);
}

.ef-badge[data-tone="amber"] {
  border-color: var(--ef-amber-border);
  background: var(--ef-amber-soft);
  color: var(--ef-amber-text);
}

.ef-badge[data-tone="slate"] {
  border-color: var(--ef-slate-border);
  background: var(--ef-slate-soft);
  color: var(--ef-slate-text);
}

.ef-badge[data-tone="red"] {
  border-color: var(--ef-red-border);
  background: var(--ef-red-soft);
  color: var(--ef-red-text);
}

.ef-code {
  margin: 0;
  padding: 12px 14px;
  border-radius: 9px;
  border: 1px solid var(--ef-border);
  background: var(--ef-card);
  font-family: var(--ef-mono);
  font-size: 12px;
  line-height: 1.55;
  color: var(--ef-text);
  overflow-x: auto;
  white-space: pre-wrap;
  word-break: break-word;
}

.ef-split {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px;
}

.ef-pane {
  border-radius: 9px;
  border: 1px solid var(--ef-border);
  background: var(--ef-card);
  padding: 11px 13px;
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.ef-pane[data-tone="emerald"] { border-color: var(--ef-emerald-border); }
.ef-pane[data-tone="amber"] { border-color: var(--ef-amber-border); }
.ef-pane[data-tone="red"] { border-color: var(--ef-red-border); }
.ef-pane[data-tone="sky"] { border-color: var(--ef-sky-border); }

.ef-pane-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  flex-wrap: wrap;
}

.ef-pane-label {
  font-family: var(--ef-mono);
  font-size: 10.5px;
  font-weight: 650;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--ef-text-muted);
}

.ef-pane-body {
  font-family: var(--ef-mono);
  font-size: 12px;
  line-height: 1.6;
  color: var(--ef-text);
  word-break: break-word;
}

.ef-token {
  display: inline-block;
  padding: 0 5px;
  border-radius: 4px;
  font-weight: 600;
}

.ef-token[data-tone="emerald"] {
  background: var(--ef-emerald-soft);
  color: var(--ef-emerald-text);
  border: 1px solid var(--ef-emerald-border);
}

.ef-token[data-tone="amber"] {
  background: var(--ef-amber-soft);
  color: var(--ef-amber-text);
  border: 1px solid var(--ef-amber-border);
}

.ef-token[data-tone="red"] {
  background: var(--ef-red-soft);
  color: var(--ef-red-text);
  border: 1px solid var(--ef-red-border);
}

.ef-token[data-tone="sky"] {
  background: var(--ef-sky-soft);
  color: var(--ef-sky-text);
  border: 1px solid var(--ef-sky-border);
}

.ef-note {
  font-size: 12.5px;
  line-height: 1.45;
  color: var(--ef-text-sub);
  margin: 0;
}

@media (max-width: 620px) {
  .ef-header { padding: 14px 14px 12px; }
  .ef-tabs { padding: 10px 14px; gap: 6px; }
  .ef-tab { flex: 1 1 auto; justify-content: center; font-size: 12px; padding: 7px 10px; min-height: 38px; }
  .ef-stage { padding: 10px 8px; }
  .ef-inspector { padding: 12px 14px 14px; }
  .ef-split { grid-template-columns: 1fr; }
  .ef-code, .ef-pane-body { font-size: 11.5px; }
}

@media (prefers-reduced-motion: reduce) {
  .ef-flow-line,
  .ef-flow-line-rev,
  .ef-pulse {
    animation: none !important;
  }
}
`;
