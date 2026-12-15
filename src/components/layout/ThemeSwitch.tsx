import type { MouseEvent } from "react";
import { Icon, type IconName } from "@/components/icons/Icon";
import { SlidingThumb } from "@/components/ui/SlidingThumb";
import { chooseTheme, type ThemeChoice, useTheme, useThemeChoice } from "@/lib/theme";
import { cn } from "@/lib/utils";

const placeOf = (event: MouseEvent<HTMLElement>) => {
  const box = event.currentTarget.getBoundingClientRect();
  return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
};

/** The switch in the header: one press turns the mode. The sun and the moon trade places. */
export function ThemeToggle() {
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  return (
    <button type="button" className="icon-btn relative" onClick={(e) => chooseTheme(next, placeOf(e))} aria-label={`Switch to ${next} mode`}>
      {(["day", "night"] as const).map((name) => (
        <Icon
          key={name}
          name={name}
          size={19}
          className={cn(
            "absolute transition-[opacity,rotate,scale] duration-600 ease-out",
            name === "day" ? "light:opacity-0 light:rotate-90 light:scale-50" : "dark:opacity-0 dark:-rotate-90 dark:scale-50",
          )}
        />
      ))}
    </button>
  );
}

const CHOICES: { id: ThemeChoice; label: string; icon: IconName }[] = [
  { id: "system", label: "System", icon: "system" },
  { id: "dark", label: "Dark", icon: "night" },
  { id: "light", label: "Light", icon: "day" },
];

/** All three choices with their words: in the footer and in the phone menu. */
export function ThemeSegment() {
  const choice = useThemeChoice();
  return (
    <fieldset className="relative m-0 inline-flex rounded-[13px] border-0 bg-fill p-[3px]" aria-label="Colour mode">
      <SlidingThumb watch={choice} />
      {CHOICES.map(({ id, label, icon }) => (
        <button
          key={id}
          type="button"
          data-on={choice === id ? "" : undefined}
          aria-pressed={choice === id}
          onClick={(e) => chooseTheme(id, placeOf(e))}
          className={cn(
            "relative inline-flex h-8 items-center gap-1.5 rounded-[10px] border-0 bg-transparent px-3 text-[13px] transition-colors duration-200",
            choice === id ? "text-ink" : "text-faint hover:text-ink",
          )}
        >
          <Icon name={icon} size={15} />
          <span className="cap">{label}</span>
        </button>
      ))}
    </fieldset>
  );
}
