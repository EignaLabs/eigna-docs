import { type FigureLabel, type FigureMode, SceneFigure } from "@/components/three/SceneFigure";

const term = (text: string) => <code className="term font-sans">{text}</code>;

const MODES: FigureMode[] = [
  {
    id: "own",
    label: "Your model",
    title: "Nothing to hide from your own model",
    note: "Inside the encrypted eigna:// channel the full context stays as it is. It never touches an outside service.",
    sides: [
      ["Your prompt", <>Transfer to IBAN {term("CH93 0076 2011 6238")} with the key {term("sk_live_9821a4f0")}</>],
      ["What leaves", "The same words, sealed for your model"],
    ],
  },
  {
    id: "masked",
    label: "Outside app",
    title: "Masked before it leaves",
    note: "The outside app gets placeholders that always stand for the same value. The list that links them stays in the memory of your computer.",
    sides: [
      ["Your prompt", <>Transfer to IBAN {term("CH93 0076 2011 6238")} with the key {term("sk_live_9821a4f0")}</>],
      ["What leaves", <>Transfer to IBAN {term("[EIGNA_IBAN_1]")} with the key {term("[EIGNA_KEY_2]")}</>],
    ],
  },
  {
    id: "blocked",
    label: "Forbidden",
    title: "Stopped at the gate",
    note: "When a rule forbids it, nothing is sent at all, and the reason is shown in Eigna Bots.",
    sides: [
      ["The attempt", <>Read {term("~/.ssh/id_private")}</>],
      ["What leaves", "Nothing, 0 bytes"],
      ["The answer", <>Error {term("-32003")} with the rule {term("FORBIDDEN_SECRET_PATH")}</>],
    ],
  },
];

const LABELS: FigureLabel[] = [
  { anchor: "prompt", title: "Your prompt" },
  { anchor: "gate", title: "Privacy firewall", text: "In Eigna Bots" },
  { anchor: "model", title: "Your model", text: "As written", modes: [0], align: "left" },
  { anchor: "app", title: "Outside app", text: "Masked", modes: [1], align: "left" },
  { anchor: "blocked", title: "Stopped", text: "Nothing arrives", modes: [2], align: "left" },
];

const load = () => import("@/components/three/firewall").then((m) => m.firewall);

/** One prompt and the gate it meets: passed on, masked or stopped. */
export function FigurePrivacyFirewall() {
  return <SceneFigure initial={1} name="The privacy firewall at work" description="A prompt meets a gate with three openings: to your own model it passes unchanged, to an outside app its secrets are masked, and a forbidden action is stopped." modes={MODES} labels={LABELS} load={load} />;
}
