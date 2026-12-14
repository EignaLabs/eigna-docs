import { Check, Copy } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface CodeTab {
  id: string;
  label: string;
  language?: string;
  code: string;
}

interface CodeBlockProps {
  code?: string;
  language?: string;
  title?: string;
  tabs?: CodeTab[];
  maxHeightClass?: string;
  className?: string;
}

const KEYWORD_SETS: Record<string, Set<string>> = {
  protobuf: new Set([
    "syntax",
    "package",
    "import",
    "option",
    "service",
    "rpc",
    "returns",
    "message",
    "enum",
    "oneof",
    "repeated",
    "optional",
    "map",
    "reserved",
    "extend",
    "stream",
    "true",
    "false",
  ]),
  ts: new Set([
    "import",
    "from",
    "export",
    "const",
    "let",
    "async",
    "await",
    "for",
    "of",
    "if",
    "return",
    "new",
    "true",
    "false",
    "null",
  ]),
  rust: new Set([
    "use",
    "pub",
    "async",
    "fn",
    "let",
    "mut",
    "if",
    "return",
    "await",
    "Ok",
    "Err",
    "Some",
    "None",
    "Result",
    "true",
    "false",
  ]),
  python: new Set([
    "import",
    "from",
    "async",
    "def",
    "with",
    "as",
    "for",
    "in",
    "if",
    "await",
    "return",
    "None",
    "True",
    "False",
  ]),
  bash: new Set(["curl", "shasum", "buf", "pnpm", "cargo", "uv"]),
};

const PROTO_TYPES = new Set([
  "string",
  "bool",
  "bytes",
  "int32",
  "int64",
  "uint32",
  "uint64",
  "sint32",
  "sint64",
  "double",
  "float",
]);

function highlightLine(line: string, lang: string): ReactNode {
  if (lang === "text" || !line) return line;

  const trimmed = line.trimStart();
  if (
    ((lang === "protobuf" || lang === "ts" || lang === "rust") && trimmed.startsWith("//")) ||
    ((lang === "python" || lang === "bash") && trimmed.startsWith("#"))
  ) {
    return <span className="text-ink-muted italic">{line}</span>;
  }

  const keywords = KEYWORD_SETS[lang];
  const tokenRe =
    /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\/\/.*$|#.*$|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

  const parts: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRe.exec(line)) !== null) {
    if (match.index > lastIndex) {
      parts.push(line.slice(lastIndex, match.index));
    }
    const token = match[0];
    let cls = "";

    if ((token.startsWith("//") && (lang === "protobuf" || lang === "ts" || lang === "rust")) || (token.startsWith("#") && (lang === "python" || lang === "bash"))) {
      cls = "text-ink-muted italic";
    } else if (token.startsWith('"') || token.startsWith("'")) {
      if (lang === "json" && line.slice(match.index + token.length).trimStart().startsWith(":")) {
        cls = "text-ice-700 dark:text-ice-300";
      } else {
        cls = "text-mineral-700 dark:text-mineral-300";
      }
    } else if (/^\d/.test(token)) {
      cls = "text-sand-700 dark:text-sand-300";
    } else if (lang === "json" && (token === "true" || token === "false" || token === "null")) {
      cls = "text-sand-700 dark:text-sand-300";
    } else if (keywords?.has(token)) {
      cls = "text-ice-700 dark:text-ice-300 font-medium";
    } else if (lang === "protobuf" && PROTO_TYPES.has(token)) {
      cls = "text-sand-700 dark:text-sand-300";
    } else if (/^[A-Z][A-Za-z0-9_]+$/.test(token) && lang !== "json") {
      cls = "text-ice-700 dark:text-ice-300";
    }

    parts.push(cls ? <span key={keyIdx++} className={cls}>{token}</span> : token);
    lastIndex = match.index + token.length;
  }

  if (lastIndex < line.length) {
    parts.push(line.slice(lastIndex));
  }
  return parts;
}

export function CodeBlock({
  code,
  language,
  title,
  tabs,
  maxHeightClass = "max-h-[460px]",
  className,
}: CodeBlockProps) {
  const [activeTab, setActiveTab] = useState(0);
  const [copied, setCopied] = useState(false);

  const activeText = tabs && tabs.length > 0 ? (tabs[activeTab]?.code ?? tabs[0].code) : (code ?? "");
  const activeLang = (tabs && tabs.length > 0 ? (tabs[activeTab]?.language ?? tabs[0].label) : language ?? "text").toLowerCase();

  const renderedLines = useMemo(() => {
    return activeText.split("\n").map((line, i) => (
      <span key={i} className="block">
        {highlightLine(line, activeLang)}
        {line === "" ? "\u00a0" : null}
      </span>
    ));
  }, [activeLang, activeText]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(activeText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div
      className={cn(
        "overflow-hidden rounded-[4px] border border-hairline bg-[var(--doc-code-bg)]",
        className,
      )}
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline px-3 py-2">
        <div className="flex min-w-0 flex-wrap items-center gap-1">
          {tabs && tabs.length > 0 ? (
            tabs.map((tab, idx) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(idx)}
                className={cn(
                  "rounded-full px-2.5 py-1 text-xs font-normal transition-colors cursor-pointer",
                  idx === activeTab
                    ? "border border-hairline-strong bg-surface-elevated text-ink"
                    : "border border-transparent text-ink-muted hover:text-ink",
                )}
              >
                {tab.label}
              </button>
            ))
          ) : (
            <span className="font-mono text-[11.5px] font-normal text-ink-muted">
              {title || activeLang || "Code"}
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleCopy}
          aria-label="Copy code snippet"
          className="inline-flex items-center gap-1 rounded-full border border-hairline px-2.5 py-1 text-[11px] font-normal text-ink-secondary transition-colors hover:border-hairline-strong hover:text-ink cursor-pointer"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-mineral-700 dark:text-mineral-300" /> : <Copy className="h-3.5 w-3.5" />}
          <span>{copied ? "Copied" : "Copy"}</span>
        </button>
      </div>
      <pre
        className={cn(
          "doc-scroll overflow-auto p-3.5 font-mono text-[12.5px] leading-relaxed text-ink",
          maxHeightClass,
        )}
      >
        <code>{renderedLines}</code>
      </pre>
    </div>
  );
}
