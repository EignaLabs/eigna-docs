import { cva, type VariantProps } from "class-variance-authority";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

/* Interference v1.0 button geometry: 24px pill radius, 1px hairlines, zero shadows. */
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-1.5 rounded-full text-sm font-normal transition-colors cursor-pointer disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-ink text-canvas hover:opacity-90",
        secondary: "border border-hairline bg-surface text-ink hover:border-hairline-strong",
        outline: "border border-hairline bg-transparent text-ink-secondary hover:bg-surface hover:text-ink",
        ghost: "text-ink-secondary hover:bg-surface hover:text-ink",
      },
      size: {
        default: "h-9 px-4",
        sm: "h-8 px-3 text-xs",
        icon: "h-8 w-8",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  },
);

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={cn(buttonVariants({ variant, size }), className)} {...props} />;
}
