import { ChevronDown, ChevronRight } from "lucide-react";
import { useState } from "react";
import type { SchemaNode } from "@/lib/types";
import { Badge } from "@/components/ui/badge";

interface SchemaTreeProps {
  schema: SchemaNode | null | undefined;
  schemas: Record<string, SchemaNode>;
  defaultExpanded?: boolean;
}

function formatTypeLabel(node: SchemaNode, schemas: Record<string, SchemaNode>): string {
  if (node.type === "ref" && node.ref) {
    const target = schemas[node.ref];
    if (target?.enum) return `enum (${node.ref})`;
    return node.ref;
  }
  if (node.type === "array" && node.items) {
    return `${formatTypeLabel(node.items, schemas)}[]`;
  }
  if (node.format) return `${node.type} (${node.format})`;
  return node.type;
}

function resolveNode(
  node: SchemaNode,
  schemas: Record<string, SchemaNode>,
  seen: Set<string>,
): { resolved: SchemaNode; refName?: string; recursive?: boolean } {
  if (node.type === "ref" && node.ref) {
    if (seen.has(node.ref)) {
      return { resolved: node, refName: node.ref, recursive: true };
    }
    const target = schemas[node.ref];
    if (target) {
      return {
        resolved: { ...target, description: node.description || target.description },
        refName: node.ref,
      };
    }
  }
  return { resolved: node };
}

function SchemaRow({
  name,
  required,
  node,
  schemas,
  depth,
  seen,
}: {
  name?: string;
  required?: boolean;
  node: SchemaNode;
  schemas: Record<string, SchemaNode>;
  depth: number;
  seen: Set<string>;
}) {
  const { resolved, refName, recursive } = resolveNode(node, schemas, seen);
  const childSeen = refName ? new Set([...seen, refName]) : seen;

  const expandableChildren =
    !recursive &&
    ((resolved.properties && resolved.properties.length > 0) ||
      (resolved.type === "array" && resolved.items && (resolved.items.type === "ref" || resolved.items.properties)) ||
      (resolved.variants && resolved.variants.length > 0));

  const [expanded, setExpanded] = useState(depth < 1);

  return (
    <div className={depth > 0 ? "border-l border-hairline pl-3.5" : ""}>
      <div className="py-2">
        <div className="flex flex-wrap items-center gap-2">
          {expandableChildren ? (
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              className="inline-flex items-center gap-1 font-mono text-[12.5px] font-medium text-ink hover:text-ice-300 cursor-pointer"
            >
              {expanded ? (
                <ChevronDown className="h-3.5 w-3.5 text-ink-muted" />
              ) : (
                <ChevronRight className="h-3.5 w-3.5 text-ink-muted" />
              )}
              <span>{name || refName || "object"}</span>
            </button>
          ) : name ? (
            <span className="font-mono text-[12.5px] font-medium text-ink">{name}</span>
          ) : null}

          <Badge variant="default" className="text-[10.5px]">
            {formatTypeLabel(node, schemas)}
          </Badge>

          {required ? (
            <Badge variant="amber" className="text-[10px]">
              required
            </Badge>
          ) : null}

          {resolved.nullable ? (
            <Badge variant="default" className="text-[10px]">
              nullable
            </Badge>
          ) : null}

          {recursive ? (
            <span className="font-mono text-[11px] text-ink-muted">recursive ref</span>
          ) : null}
        </div>

        {resolved.description ? (
          <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{resolved.description}</p>
        ) : null}

        {resolved.enum && resolved.enum.length > 0 ? (
          <div className="mt-1.5 flex flex-wrap items-center gap-1">
            <span className="text-[11px] text-ink-muted">Allowed:</span>
            {resolved.enum.map((val) => (
              <code
                key={String(val)}
                className="rounded border border-hairline bg-surface-subtle px-1.5 py-0.5 font-mono text-[11px] text-ink"
              >
                {String(val)}
              </code>
            ))}
          </div>
        ) : null}
      </div>

      {expandableChildren && expanded ? (
        <div className="mt-0.5 space-y-0.5">
          {resolved.properties?.map((prop) => (
            <SchemaRow
              key={prop.name}
              name={prop.name}
              required={prop.required}
              node={prop.schema}
              schemas={schemas}
              depth={depth + 1}
              seen={childSeen}
            />
          ))}
          {resolved.type === "array" && resolved.items ? (
            <SchemaRow
              name="[item]"
              node={resolved.items}
              schemas={schemas}
              depth={depth + 1}
              seen={childSeen}
            />
          ) : null}
          {resolved.variants?.map((variant, idx) => (
            <SchemaRow
              key={idx}
              name={`variant_${idx + 1}`}
              node={variant}
              schemas={schemas}
              depth={depth + 1}
              seen={childSeen}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function SchemaTree({ schema, schemas, defaultExpanded = true }: SchemaTreeProps) {
  if (!schema) {
    return <p className="text-xs text-ink-muted">Empty payload.</p>;
  }
  const { resolved, refName } = resolveNode(schema, schemas, new Set());
  if (resolved.properties && resolved.properties.length > 0 && defaultExpanded) {
    const seen = refName ? new Set([refName]) : new Set<string>();
    return (
      <div className="divide-y divide-hairline">
        {resolved.properties.map((prop) => (
          <SchemaRow
            key={prop.name}
            name={prop.name}
            required={prop.required}
            node={prop.schema}
            schemas={schemas}
            depth={0}
            seen={seen}
          />
        ))}
      </div>
    );
  }
  return <SchemaRow node={schema} schemas={schemas} depth={0} seen={new Set()} />;
}
