import { type FigureLabel, type FigureMode, SceneFigure } from "@/components/three/SceneFigure";

const MODES: FigureMode[] = [
  {
    id: "private",
    label: "Your models",
    title: "A private request on eigna://",
    note: "Prompts travel encrypted from end to end, straight into the models of your organization. No other organization can see them.",
    code: {
      language: "text",
      text: "POST https://api.eigna.ai/v1/chat/completions\nAuthorization: Bearer EIGNA_API_KEY\nModel: eigna://org/acme/model/coding\nTransport: TLS 1.3, hybrid post-quantum",
    },
  },
  {
    id: "acp",
    label: "Your Bots",
    title: "A turn with a Bot over ACP",
    note: "Every Bot has a disk of its own. Before a file is written or a command runs, Eigna Bots asks you through session/request_permission.",
    code: {
      language: "json",
      text: '{\n  "jsonrpc": "2.0", "id": 7,\n  "method": "session/prompt",\n  "params": {\n    "bot": "Bot A",\n    "cwd": "/workspace/acme",\n    "permissionGate": "required"\n  }\n}',
    },
  },
  {
    id: "mcp",
    label: "Outside plugins",
    title: "A plugin call over MCP",
    note: "Plugins stand behind the isolation line. They get the arguments you allow and nothing else, never a key and never the vault.",
    code: {
      language: "json",
      text: '{\n  "jsonrpc": "2.0", "id": 14,\n  "method": "tools/call",\n  "params": {\n    "plugin": "eigna://plugin/github",\n    "tool": "list_open_issues",\n    "scope": "read-only"\n  }\n}',
    },
  },
];

const LABELS: FigureLabel[] = [
  { anchor: "device", title: "Eigna Bots", text: "On your device" },
  { anchor: "models", title: "Your models", text: "Sealed for you", modes: [0], align: "left" },
  { anchor: "bots", title: "Your Bots", text: "A disk each", modes: [1], align: "left" },
  { anchor: "plugins", title: "Plugins", text: "Behind the line", modes: [2], align: "left" },
];

const load = () => import("@/components/three/architecture").then((m) => m.architecture);

/** How Eigna connects: your device, and three rails that never meet. */
export function FigureArchitecture() {
  return <SceneFigure name="How Eigna connects" description="Eigna Bots on your device, with three separate rails: to your models, to your Bots and to outside plugins behind an isolation line." modes={MODES} labels={LABELS} load={load} />;
}
