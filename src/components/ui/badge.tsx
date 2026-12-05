import { cva, type VariantProps } from "class-variance-authority";
import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-medium tracking-tight font-mono whitespace-nowrap",
  {
    variants: {
      variant: {
        default: "border-hairline-strong bg-surface-subtle text-ink-secondary",
        accent: "border-ice-300/35 bg-ice-300/10 text-ice-700 dark:text-ice-300",
        emerald: "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        sky: "border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-300",
        amber: "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300",
        rose: "border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300",
        GET: "border-emerald-500/35 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
        POST: "border-sky-500/35 bg-sky-500/10 text-sky-700 dark:text-sky-300",
        PUT: "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300",
        DELETE: "border-rose-500/35 bg-rose-500/10 text-rose-700 dark:text-rose-300",
        PATCH: "border-amber-500/35 bg-amber-500/10 text-amber-700 dark:text-amber-300",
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
  if (upper === "SUB") return "emerald";
  if (upper === "PUB") return "sky";
  return "default";
}
