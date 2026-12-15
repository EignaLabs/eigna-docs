import { useState } from "react";
import { Icon } from "@/components/icons/Icon";
import type { SchemaNode } from "@/lib/types";
import { cn } from "@/lib/utils";

type Schemas = Record<string, SchemaNode>;

function typeLabel(node: SchemaNode, schemas: Schemas): string {
  if (node.type === "ref" && node.ref) return schemas[node.ref]?.enum ? `enum ${node.ref}` : node.ref;
  if (node.type === "array" && node.items) return `list of ${typeLabel(node.items, schemas)}`;
  if (node.type === "oneOf") return "one of several";
  return node.format ? `${node.type}, ${node.format}` : node.type;
}

function resolve(node: SchemaNode, schemas: Schemas, seen: Set<string>): { node: SchemaNode; ref?: string; recursive?: boolean } {
  if (node.type !== "ref" || !node.ref) return { node };
  if (seen.has(node.ref)) return { node, ref: node.ref, recursive: true };
  const target = schemas[node.ref];
  return target ? { node: { ...target, description: node.description || target.description }, ref: node.ref } : { node };
}

interface RowProps {
  name?: string;
  required?: boolean;
  node: SchemaNode;
  schemas: Schemas;
  depth: number;
  seen: Set<string>;
}

function Row({ name, required, node: raw, schemas, depth, seen }: RowProps) {
  const { node, ref, recursive } = resolve(raw, schemas, seen);
  const within = ref ? new Set([...seen, ref]) : seen;
  const items = node.type === "array" && node.items && (node.items.type === "ref" || node.items.properties) ? resolve(node.items, schemas, within) : null;
  const children = recursive ? [] : (node.properties ?? items?.node.properties ?? []);
  const variants = recursive ? [] : (node.variants ?? []);
  const opens = children.length > 0 || variants.length > 0;
  const [open, setOpen] = useState(false);
  const childSeen = items?.ref ? new Set([...within, items.ref]) : within;

  return (
    <li className="border-t border-line first:border-t-0">
      <div className="py-4">
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <span className="text-[15px] font-[450] [overflow-wrap:anywhere] text-ink">{name ?? ref ?? "Value"}</span>
          <span className="text-[13.5px] text-faint">{typeLabel(raw, schemas)}</span>
          {required ? <span className="text-[13px] text-sand">Required</span> : null}
          {node.nullable ? <span className="text-[13px] text-faint">Can be null</span> : null}
          {recursive ? <span className="text-[13px] text-faint">Same shape as above</span> : null}
        </div>
        {node.description ? <p className="mt-1.5 max-w-[46em] text-[14.5px] leading-[1.55] text-soft">{node.description}</p> : null}
        {node.enum?.length ? (
          <p className="mt-2 flex flex-wrap gap-1.5 text-[13.5px]">
            {node.enum.map((v) => (
              <code key={String(v)} className="term font-sans">
                {String(v)}
              </code>
            ))}
          </p>
        ) : null}
        {opens ? (
          <button
            type="button"
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            data-index="skip"
            className="relative mt-2.5 inline-flex items-center gap-2 border-0 bg-transparent p-0 text-[13.5px] text-faint transition-colors duration-200 after:absolute after:-inset-x-2 after:-inset-y-3 hover:text-ink"
          >
            <Icon name="chevron-down" size={15} className={cn("transition-transform duration-500 ease-out", !open && "-rotate-90")} />
            <span className="cap">
              {open ? "Hide" : "Show"} {children.length ? `${children.length} ${children.length === 1 ? "field" : "fields"}` : `${variants.length} variants`}
            </span>
          </button>
        ) : null}
      </div>
      {opens ? (
        <div className="fold" data-open={open ? "" : undefined}>
          {open || depth < 1 ? (
            <ul className="m-0 ml-1.5 list-none border-l border-line p-0 pl-5">
              {children.map((p) => (
                <Row key={p.name} name={p.name} required={p.required} node={p.schema} schemas={schemas} depth={depth + 1} seen={childSeen} />
              ))}
              {variants.map((v, i) => (
                // biome-ignore lint/suspicious/noArrayIndexKey: variants have no name of their own
                <Row key={i} name={v.ref ?? `Variant ${i + 1}`} node={v} schemas={schemas} depth={depth + 1} seen={within} />
              ))}
            </ul>
          ) : (
            <span />
          )}
        </div>
      ) : null}
    </li>
  );
}

/** A schema as a list of fields. What is nested stays folded until it is asked for. */
export function SchemaTree({ schema, schemas }: { schema: SchemaNode | null | undefined; schemas: Schemas }) {
  if (!schema) return <p className="t-small">No body.</p>;
  const { node, ref } = resolve(schema, schemas, new Set());
  const seen = new Set<string>(ref ? [ref] : []);
  return (
    <ul className="m-0 list-none p-0">
      {node.properties?.length ? (
        node.properties.map((p) => <Row key={p.name} name={p.name} required={p.required} node={p.schema} schemas={schemas} depth={0} seen={seen} />)
      ) : (
        <Row node={schema} schemas={schemas} depth={0} seen={new Set()} />
      )}
    </ul>
  );
}
