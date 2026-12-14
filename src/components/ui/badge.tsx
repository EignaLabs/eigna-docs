import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/* Interference v1.0 four-state status palette only:
   Ice (released/info), Mineral (learning/active/read), Sand (held/write), Oxide (blocked/delete). */
const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-[3px] border px-2 py-0.5 text-[11px] font-normal font-mono whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-hairline-strong bg-surface-subtle text-ink-secondary",
        accent: "border-ice-700/30 bg-ice-50 text-ice-700 dark:border-ice-300/35 dark:bg-ice-300/12 dark:text-ice-300",
        ice: "border-ice-700/30 bg-ice-50 text-ice-700 dark:border-ice-300/35 dark:bg-ice-300/12 dark:text-ice-300",
        mineral:
          "border-mineral-700/30 bg-mineral-50 text-mineral-700 dark:border-mineral-300/35 dark:bg-mineral-300/12 dark:text-mineral-300",
        sand: "border-sand-700/30 bg-sand-50 text-sand-700 dark:border-sand-300/35 dark:bg-sand-300/12 dark:text-sand-300",
        oxide:
          "border-oxide-700/30 bg-oxide-50 text-oxide-700 dark:border-oxide-300/35 dark:bg-oxide-300/12 dark:text-oxide-300",
        emerald:
          "border-mineral-700/30 bg-mineral-50 text-mineral-700 dark:border-mineral-300/35 dark:bg-mineral-300/12 dark:text-mineral-300",
        sky: "border-ice-700/30 bg-ice-50 text-ice-700 dark:border-ice-300/35 dark:bg-ice-300/12 dark:text-ice-300",
        amber:
          "border-sand-700/30 bg-sand-50 text-sand-700 dark:border-sand-300/35 dark:bg-sand-300/12 dark:text-sand-300",
        rose: "border-oxide-700/30 bg-oxide-50 text-oxide-700 dark:border-oxide-300/35 dark:bg-oxide-300/12 dark:text-oxide-300",
        GET: "border-mineral-700/30 bg-mineral-50 text-mineral-700 dark:border-mineral-300/35 dark:bg-mineral-300/12 dark:text-mineral-300",
        POST: "border-ice-700/30 bg-ice-50 text-ice-700 dark:border-ice-300/35 dark:bg-ice-300/12 dark:text-ice-300",
        PUT: "border-sand-700/30 bg-sand-50 text-sand-700 dark:border-sand-300/35 dark:bg-sand-300/12 dark:text-sand-300",
        DELETE:
          "border-oxide-700/30 bg-oxide-50 text-oxide-700 dark:border-oxide-300/35 dark:bg-oxide-300/12 dark:text-oxide-300",
        PATCH:
          "border-sand-700/30 bg-sand-50 text-sand-700 dark:border-sand-300/35 dark:bg-sand-300/12 dark:text-sand-300",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  },
);

export interface BadgeProps extends HTMLAttributes<HTMLSpanElement>, VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export function methodBadgeVariant(method: string): BadgeProps["variant"] {
  const upper = method.toUpperCase();
  if (upper === "GET" || upper === "POST" || upper === "PUT" || upper === "DELETE" || upper === "PATCH") {
    return upper;
  }
  if (upper === "SUB") return "mineral";
  if (upper === "PUB") return "ice";
  return "default";
}
