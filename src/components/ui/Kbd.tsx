import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

/** The shortcut as this device writes it: ⌘ on Apple devices, Ctrl everywhere else. */
export function useShortcut(key: string): string {
  const [label, setLabel] = useState(`⌘${key}`);
  useEffect(() => {
    if (!/mac|iphone|ipad/i.test(navigator.platform)) setLabel(`Ctrl ${key}`);
  }, [key]);
  return label;
}

/** A key on a quiet keycap, for the fields that a shortcut opens. Hidden on touch screens, where there is no keyboard. */
export function Kbd({ children, className }: { children: string; className?: string }) {
  return (
    <kbd className={cn("kbd pointer-coarse:hidden", className)} aria-hidden="true">
      <span className="cap">{children}</span>
    </kbd>
  );
}
