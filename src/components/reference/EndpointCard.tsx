import { KeyRound, Lock, ShieldCheck } from "lucide-react";
import { useState } from "react";
import type { RestOperation, SchemaNode } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Badge, methodBadgeVariant } from "@/components/ui/badge";
import { CodeBlock } from "@/components/ui/code-block";
import { SchemaTree } from "@/components/reference/SchemaTree";

interface EndpointCardProps {
  operation: RestOperation;
  schemas: Record<string, SchemaNode>;
  expandedByDefault?: boolean;
  onSelectOperation?: (opId: string) => void;
}

function authBadgeLabel(scheme: string): { label: string; variant: "emerald" | "sky" | "amber" | "default" } {
  if (scheme === "PqPopAuth") return { label: "X-Eigna-PQ-Auth", variant: "emerald" };
  if (scheme === "BearerAuth") return { label: "Bearer", variant: "sky" };
  if (scheme === "SessionCookieAuth") return { label: "Session Cookie", variant: "amber" };
  return { label: "Public", variant: "default" };
}

export function EndpointCard({
  operation,
  schemas,
  expandedByDefault = false,
  onSelectOperation,
}: EndpointCardProps) {
  const [open, setOpen] = useState(expandedByDefault);
  const [schemaTab, setSchemaTab] = useState<"request" | "response">(
    operation.requestBody ? "request" : "response",
  );
  const primaryResponse =
    operation.responses.find((r) => r.status.startsWith("2")) ?? operation.responses[0];

  return (
    <article
      id={operation.id}
      className="scroll-mt-20 overflow-hidden rounded-2xl border border-hairline bg-surface transition-colors hover:border-hairline-strong"
    >
      <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="min-w-0 space-y-1.5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant={methodBadgeVariant(operation.method)} className="px-2 py-0.5 text-xs font-semibold">
              {operation.method}
            </Badge>
            <code className="break-all font-mono text-[13.5px] font-medium text-ink">
              {operation.path}
            </code>
          </div>
          {expandedByDefault ? (
            <h1 className="text-xl font-semibold tracking-tight text-ink sm:text-2xl">{operation.summary}</h1>
          ) : (
            <h3 className="text-[15px] font-semibold text-ink">{operation.summary}</h3>
          )}
          {operation.description ? (
            <p className="text-xs leading-relaxed text-ink-secondary">{operation.description}</p>
          ) : null}
        </div>

        <div className="flex shrink-0 flex-wrap items-center gap-2">
          {operation.security.map((scheme) => {
            const info = authBadgeLabel(scheme);
            return (
              <Badge key={scheme} variant={info.variant}>
                {scheme === "PqPopAuth" ? (
                  <ShieldCheck className="h-3 w-3" />
                ) : scheme === "BearerAuth" ? (
                  <KeyRound className="h-3 w-3" />
                ) : (
                  <Lock className="h-3 w-3" />
                )}
                {info.label}
              </Badge>
            );
          })}
          {!expandedByDefault ? (
            <button
              type="button"
              onClick={() => setOpen((v) => !v)}
              className="rounded-lg border border-hairline bg-surface-subtle px-2.5 py-1 text-xs font-medium text-ink transition-colors hover:border-hairline-strong cursor-pointer"
            >
              {open ? "Hide spec" : "Inspect"}
            </button>
          ) : null}
          {onSelectOperation && !expandedByDefault ? (
            <button
              type="button"
              onClick={() => onSelectOperation(operation.id)}
              className="rounded-lg border border-hairline px-2.5 py-1 text-xs font-medium text-ink-secondary transition-colors hover:border-hairline-strong hover:text-ink cursor-pointer"
            >
              Permalink
            </button>
          ) : null}
        </div>
      </div>

      {open ? (
        <div className="grid gap-6 border-t border-hairline bg-surface-subtle/35 p-4 sm:p-5 xl:grid-cols-12">
          <div className="min-w-0 space-y-5 xl:col-span-6">
            {operation.parameters.length > 0 ? (
              <div>
                <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                  Parameters
                </h4>
                <div className="divide-y divide-hairline rounded-xl border border-hairline bg-surface px-3.5">
                  {operation.parameters.map((param) => (
                    <div key={`${param.in}-${param.name}`} className="py-2.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <code className="font-mono text-xs font-semibold text-ink">{param.name}</code>
                        <Badge variant="default" className="text-[10px]">
                          {param.in}
                        </Badge>
                        <Badge variant="default" className="text-[10px]">
                          {param.schema.type}
                        </Badge>
                        {param.required ? (
                          <Badge variant="amber" className="text-[10px]">
                            required
                          </Badge>
                        ) : null}
                      </div>
                      {param.description ? (
                        <p className="mt-1 text-xs text-ink-secondary">{param.description}</p>
                      ) : null}
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div>
              <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex shrink-0 rounded-lg border border-hairline bg-surface p-0.5">
                  {operation.requestBody ? (
                    <button
                      type="button"
                      onClick={() => setSchemaTab("request")}
                      className={cn(
                        "whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                        schemaTab === "request" ? "bg-surface-elevated text-ink shadow-xs" : "text-ink-muted hover:text-ink",
                      )}
                    >
                      Request Body
                    </button>
                  ) : null}
                  <button
                    type="button"
                    onClick={() => setSchemaTab("response")}
                    className={cn(
                      "whitespace-nowrap rounded-md px-2.5 py-1 text-xs font-medium transition-colors cursor-pointer",
                      schemaTab === "response" ? "bg-surface-elevated text-ink shadow-xs" : "text-ink-muted hover:text-ink",
                    )}
                  >
                    Response ({primaryResponse?.status ?? "200"})
                  </button>
                </div>
                <span className="font-mono text-[11px] text-ink-muted">
                  {operation.operationId}
                </span>
              </div>

              <div className="rounded-xl border border-hairline bg-surface px-3.5 py-1.5">
                {schemaTab === "request" && operation.requestBody ? (
                  <SchemaTree schema={operation.requestBody.schema} schemas={schemas} />
                ) : (
                  <SchemaTree schema={primaryResponse?.schema} schemas={schemas} />
                )}
              </div>
            </div>

            <div>
              <h4 className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">
                Status Codes
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {operation.responses.map((resp) => (
                  <div
                    key={resp.status}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-2.5 py-1 text-xs"
                  >
                    <Badge variant={resp.status.startsWith("2") ? "emerald" : resp.status.startsWith("4") ? "amber" : "rose"}>
                      {resp.status}
                    </Badge>
                    <span className="text-ink-secondary">{resp.description}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="min-w-0 space-y-4 xl:col-span-6">
            <CodeBlock
              tabs={[
                { id: "curl", label: "cURL", language: "bash", code: operation.examples.curl },
                { id: "ts", label: "TypeScript", language: "ts", code: operation.examples.typescript },
                { id: "py", label: "Python", language: "python", code: operation.examples.python },
                { id: "rs", label: "Rust (buffa)", language: "rust", code: operation.examples.rust },
              ]}
            />

            {primaryResponse?.example ? (
              <CodeBlock
                title={`Example ${primaryResponse.status} JSON Response`}
                language="json"
                code={JSON.stringify(primaryResponse.example, null, 2)}
                maxHeightClass="max-h-[260px]"
              />
            ) : null}
          </div>
        </div>
      ) : null}
    </article>
  );
}
