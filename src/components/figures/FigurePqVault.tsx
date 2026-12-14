import { type FigureLabel, type FigureMode, SceneFigure } from "@/components/three/SceneFigure";

const MODES: FigureMode[] = [
  {
    id: "seal",
    label: "Seal",
    title: "Closed before it leaves",
    note: "Encryption is finished before the request touches the network. Private keys are never written into it.",
    sides: [
      ["On your device", "Q4-board-memo.pdf, a contract draft for Acme"],
      ["What is sent", <code key="c" className="term font-sans">9f3a c81e 4b07 d2a1</code>],
      ["Plain text sent", "0 bytes"],
    ],
  },
  {
    id: "store",
    label: "Store",
    title: "What Eigna keeps",
    note: "Even with full access to the database there is only ciphertext, and the public data that checks signatures.",
    code: { language: "json", text: '{\n  "vault": "eigna://vault/primary",\n  "ciphertext": "9f3a c81e 4b07 d2a1 7e04 b19c",\n  "private_key_stored": false\n}' },
  },
  {
    id: "reveal",
    label: "Reveal",
    title: "Opened by you, on your device",
    note: "No script and no server can open a record. It takes a fresh confirmation with your passkey.",
    sides: [
      ["First", <>Your passkey confirms it is you (<code key="c" className="term font-sans">userVerification: "required"</code>)</>],
      ["Then", "Eigna Bots fetches the ciphertext"],
      ["At last", "It is decrypted in the memory of your device, and cleared when you are away"],
    ],
  },
];

const LABELS: FigureLabel[] = [
  { anchor: "document", title: "Your document", modes: [0, 2] },
  { anchor: "passkey", title: "Passkey", modes: [2] },
  { anchor: "seal", title: "Seal", text: "Still on your device", modes: [0, 2] },
  { anchor: "storage", title: "Eigna storage", text: "Ciphertext only", modes: [0, 1, 2] },
];

const load = () => import("@/components/three/vault").then((m) => m.vault);

/** A document on its way into the vault and back. */
export function FigurePqVault() {
  return <SceneFigure ratio={2.3} name="The way into the vault" description="A document is sealed on your device, crosses the edge of the device as ciphertext, and rests in Eigna storage until a passkey reveals it." modes={MODES} labels={LABELS} load={load} />;
}
