import { Kbd } from "@/components/ui/Kbd";
import { cn } from "@/lib/utils";

/** The keys a result list answers to, on keycaps. Only where there is a keyboard. */
export function SearchKeys({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-6 text-[12.5px] text-faint pointer-coarse:hidden max-sm:hidden", className)} aria-hidden="true">
      <span className="flex items-center gap-2">
        <span className="flex gap-1">
          <Kbd>↑</Kbd>
          <Kbd>↓</Kbd>
        </span>
        <span className="cap">to move</span>
      </span>
      <span className="flex items-center gap-2">
        <Kbd>↵</Kbd>
        <span className="cap">to open</span>
      </span>
      <span className="ml-auto flex items-center gap-2">
        <Kbd>Esc</Kbd>
        <span className="cap">to close</span>
      </span>
    </div>
  );
}
