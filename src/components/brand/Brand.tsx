import { LOCKUP_MARK, LOCKUP_WORD } from "./lockup-paths";

/** The height of the symbol. The descender of the g hangs below it, so the middle of the box is the middle of the word. */
const LOCKUP = "0 0 3327.57 1095.85";

/** The seven crossings of the Eigna symbol, from the master file. Top to bottom. */
export const CROSSINGS = [
  "M120.76 25.9L216.51 51.8L312.25 25.9L216.51 0Z",
  "M48.96 125.9L216.51 151.18L384.06 125.9L216.51 100.62Z",
  "M11.71 225.9L216.51 251.09L421.31 225.9L216.51 200.71Z",
  "M0 325.9L216.51 351.07L433.01 325.9L216.51 300.73Z",
  "M11.71 425.9L216.51 451.09L421.31 425.9L216.51 400.71Z",
  "M48.96 525.9L216.51 551.18L384.06 525.9L216.51 500.62Z",
  "M120.76 625.9L216.51 651.8L312.25 625.9L216.51 600Z",
] as const;

/** The Figure: seven crossings, used as drawn. It takes the colour of its text. */
export function Figure({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 433.01 651.8" className={className} fill="currentColor" aria-hidden="true">
      {CROSSINGS.map((d) => (
        <path key={d} d={d} />
      ))}
    </svg>
  );
}

/** The logo as it is, with Docs as its tag: the same pill that Eigna Bots carries on bots.eigna.ai. */
export function DocsBrand({ large = false }: { large?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5 text-ink sm:gap-3">
      <svg
        viewBox={LOCKUP}
        className={large ? "h-[33px] w-auto overflow-visible" : "h-6 w-auto overflow-visible sm:h-[27px]"}
        fill="currentColor"
        role="img"
        aria-label="Eigna"
      >
        <path d={LOCKUP_MARK} />
        <path d={LOCKUP_WORD} />
      </svg>
      <span
        className={
          large
            ? "inline-flex h-7 items-center rounded-full px-3 text-[14px] leading-none inset-ring inset-ring-line-strong"
            : "inline-flex h-6 items-center rounded-full px-[9px] text-[13px] leading-none inset-ring inset-ring-line-strong sm:h-[26px] sm:px-[11px] sm:text-[14px]"
        }
      >
        <span className="cap">Docs</span>
      </span>
    </span>
  );
}
