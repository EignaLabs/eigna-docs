import { cn } from "@/lib/utils";

const TONE: Record<string, string> = {
  GET: "text-mineral",
  POST: "text-ice",
  PUT: "text-sand",
  PATCH: "text-sand",
  DELETE: "text-oxide",
  Receive: "text-mineral",
  Send: "text-ice",
};

/** An HTTP method or a stream direction: its word in its tone, without a box. */
export function Method({ name, className }: { name: string; className?: string }) {
  return <span className={cn("cap text-[12px] font-medium tracking-[0.01em]", TONE[name] ?? "text-faint", className)}>{name}</span>;
}
