import { useMemo, useState } from "react";
import { Block, Callout, DownloadLink, PageHead, Section, Table, Term } from "@/components/docs/blocks";
import { Icon } from "@/components/icons/Icon";
import { Address, FilterField, ReferencePage, ReferenceRow } from "@/components/reference/Reference";
import { SchemaTree } from "@/components/reference/SchemaTree";
import { CodeBlock } from "@/components/ui/code-block";
import { Method } from "@/components/ui/Method";
import { SlidingThumb } from "@/components/ui/SlidingThumb";
import { restReference } from "@/lib/data/rest";
import { tagIcon, tagLabel } from "@/lib/routes";
import type { RestOperation } from "@/lib/types";
import { cn } from "@/lib/utils";

const MEETING_NOTES_CRUD_CURL = `# 1. Create a structured meeting note (transcribes optional base64 audio, discards raw audio immediately)
curl -X POST "https://api.eigna.ai/v1/meetings/notes" \\
  -H "Authorization: Bearer $EIGNA_API_KEY" \\
  -H "Content-Type: application/json" \\
  -d '{"title":"Weekly sync","participants":["Omar","Ana"],"transcript":"Ship docs update today."}'

# 2. List meeting notes scoped to your org_id and user_id (limit 1..100, default 50)
curl -X GET "https://api.eigna.ai/v1/meetings/notes?limit=25" \\
  -H "Authorization: Bearer $EIGNA_API_KEY"

# 3. Fetch or delete a single note
curl -X GET "https://api.eigna.ai/v1/meetings/notes/$NOTE_ID" -H "Authorization: Bearer $EIGNA_API_KEY"
curl -X DELETE "https://api.eigna.ai/v1/meetings/notes/$NOTE_ID" -H "Authorization: Bearer $EIGNA_API_KEY"`;

export function RestApiPage({ pathname }: { pathname: string }) {
  const id = pathname.match(/^\/api-reference\/op\/([a-z0-9-]+)$/)?.[1];
  const operation = id ? restReference.operations.find((o) => o.id === id) : undefined;
  return operation ? <OperationPage key={operation.id} operation={operation} /> : <EndpointsPage />;
}

const STATUS_TONE: Record<string, string> = { "2": "text-mineral", "4": "text-sand", "5": "text-oxide" };

function OperationPage({ operation }: { operation: RestOperation }) {
  const ok = operation.responses.find((r) => r.status.startsWith("2")) ?? operation.responses[0];
  return (
    <ReferencePage
      title={operation.summary}
      address={<Address method={operation.method} path={operation.path} full={`${restReference.baseUrl}${operation.path}`} />}
      lead={operation.description ? <p>{operation.description}</p> : undefined}
      facts={[
        ["Authentication", operation.security.includes("BearerAuth") ? "Bearer API key" : "None"],
        ["Operation", operation.operationId],
        ["Topic", tagLabel(operation.tag)],
      ]}
      aside={
        <>
          <CodeBlock
            title={`Example for ${operation.summary}`}
            languages
            maxHeight={420}
            tabs={[
              { id: "curl", label: "cURL", language: "bash", code: operation.examples.curl },
              { id: "typescript", label: "TypeScript", language: "ts", code: operation.examples.typescript },
              { id: "python", label: "Python", language: "python", code: operation.examples.python },
              { id: "rust", label: "Rust", language: "rust", code: operation.examples.rust },
            ]}
          />
          {ok?.example ? <CodeBlock title={`Response ${ok.status}`} language="json" code={JSON.stringify(ok.example, null, 2)} maxHeight={340} /> : null}
        </>
      }
    >
      {operation.parameters.length > 0 ? (
        <Section id="parameters" title="Parameters">
          <ul className="m-0 mt-5 list-none p-0" data-reveal="">
            {operation.parameters.map((p) => (
              <li key={`${p.in}-${p.name}`} className="border-t border-line py-4">
                <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-[15px] font-[450] text-ink">{p.name}</span>
                  <span className="text-[13.5px] text-faint">
                    {p.schema.type} in {p.in}
                  </span>
                  {p.required ? <span className="text-[13px] text-sand">Required</span> : null}
                </div>
                {p.description ? <p className="mt-1.5 max-w-[46em] text-[14.5px] leading-[1.55] text-soft">{p.description}</p> : null}
              </li>
            ))}
          </ul>
        </Section>
      ) : null}

      {operation.requestBody ? (
        <Section id="request" title="Request body">
          <Block className="mt-5 border-t border-line">
            <SchemaTree schema={operation.requestBody.schema} schemas={restReference.schemas} />
          </Block>
        </Section>
      ) : null}

      <Section id="response" title="Response">
        <Block className="mt-5 border-t border-line">
          <SchemaTree schema={ok?.schema} schemas={restReference.schemas} />
        </Block>
      </Section>

      <Section id="status" title="Status codes">
        <Table
          className="mt-6"
          widths="18% auto"
          columns={["Status", "Meaning"]}
          rows={operation.responses.map((r) => [<span key="s" className={cn("tabular-nums", STATUS_TONE[r.status[0]])}>{r.status}</span>, r.description])}
        />
      </Section>
    </ReferencePage>
  );
}

function EndpointsPage() {
  const [tag, setTag] = useState("all");
  const [query, setQuery] = useState("");

  const groups = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    return restReference.tags
      .filter((t) => tag === "all" || t.name === tag)
      .map((t) => ({
        name: t.name,
        operations: restReference.operations.filter((op) => {
          if (op.tag !== t.name) return false;
          const text = `${op.method} ${op.path} ${op.summary} ${op.operationId} ${op.tag} ${op.description}`.toLowerCase();
          return terms.every((term) => text.includes(term));
        }),
      }))
      .filter((g) => g.operations.length > 0);
  }, [query, tag]);

  return (
    <>
      <PageHead
        title="REST API reference"
        facts={[
          ["Base address", restReference.baseUrl],
          ["Authentication", "Bearer API key over TLS 1.3"],
          ["Format", "OpenAPI 3.1"],
        ]}
      >
        <p>
          {restReference.stats.operationCount} public endpoints for models, voice, media, retrieval and MCP. Every response stays
          inside your organization and is never cached on the way.
        </p>
      </PageHead>

      <Section id="endpoints" title="Endpoints">
        <Block className="sticky top-[calc(var(--header)+48px)] z-10 mt-7 -mx-3 bg-canvas px-3 py-3 max-lg:static xl:top-[var(--header)]" reveal={false}>
          <div className="flex flex-col gap-3">
            <FilterField value={query} onChange={setQuery} label="Filter the endpoints" placeholder="Filter by path, method or topic" />
            <div className="scroll-none relative flex overflow-x-auto" data-index="skip">
              <SlidingThumb watch={tag} />
              {["all", ...restReference.tags.map((t) => t.name)].map((name) => (
                <button
                  key={name}
                  type="button"
                  aria-pressed={tag === name}
                  data-on={tag === name ? "" : undefined}
                  onClick={() => setTag(name)}
                  className={cn("relative h-9 shrink-0 rounded-[10px] border-0 bg-transparent px-3 text-[14px] whitespace-nowrap transition-colors duration-200", tag === name ? "text-ink" : "text-faint hover:text-ink")}
                >
                  <span className="cap block">{name === "all" ? "All" : tagLabel(name)}</span>
                </button>
              ))}
            </div>
          </div>
        </Block>
        {groups.length === 0 ? (
          <p className="t-body py-14">No endpoint matches “{query}”. Try a path such as /v1/models, or a topic.</p>
        ) : (
          groups.map((group) => (
            <div key={group.name} className="mt-9">
              <h3 className="mb-3 flex items-center gap-3 text-[15px] text-soft">
                <Icon name={tagIcon(group.name)} size={19} />
                <span className="cap">{tagLabel(group.name)}</span>
              </h3>
              <ul className="m-0 list-none border-b border-line p-0" data-reveal="rows">
                {group.operations.map((op) => (
                  <ReferenceRow key={op.id} href={`/api-reference/op/${op.id}`} method={op.method} name={op.path} text={op.summary} />
                ))}
              </ul>
            </div>
          ))
        )}
      </Section>

      <Section
        id="meeting-notes"
        title="Meeting notes"
        lead={
          <p>
            These routes are live on <Term>api.eigna.ai</Term> and in all three SDKs. Audio is transcribed and deleted at once (
            <Term>audio_discarded: true</Term>). The text stays with your account and your organization.
          </p>
        }
      >
        <Table
          widths="12% 34% auto"
          columns={["Method", "Path", "What it does"]}
          rows={[
            [<Method key="m" name="POST" className="text-[13.5px]" />, <span key="p" className="text-ink">/v1/meetings/notes</span>, "Takes a transcript, or base64 audio up to 25 MiB, and saves structured notes."],
            [<Method key="m" name="GET" className="text-[13.5px]" />, <span key="p" className="text-ink">/v1/meetings/notes</span>, "Lists your notes, with a limit from 1 to 100."],
            [<Method key="m" name="GET" className="text-[13.5px]" />, <span key="p" className="text-ink">/v1/meetings/notes/{"{note_id}"}</span>, "Returns one note."],
            [<Method key="m" name="DELETE" className="text-[13.5px]" />, <span key="p" className="text-ink">/v1/meetings/notes/{"{note_id}"}</span>, "Deletes a note and confirms it."],
          ]}
        />
        <Block>
          <CodeBlock title="Create, list, fetch and delete" language="bash" code={MEETING_NOTES_CRUD_CURL} />
        </Block>
      </Section>

      <Section id="errors" title="Errors">
        <Table
          widths="14% 26% auto"
          columns={["Status", "Meaning", "What to do"]}
          rows={[
            ["400", "Bad request", "Check required fields, value ranges and the content type."],
            ["401", "Not signed in", <>Check the header <Term>Authorization: Bearer EIGNA_API_KEY</Term>.</>],
            ["403", "Not allowed", "Make sure your organization may use this model or resource."],
            ["429", "Too many requests", "Wait and try again with growing, slightly random pauses. The SDKs do this for you."],
            ["500 and 503", "A short gateway problem", <>Try again with the same <Term>Idempotency-Key</Term>.</>],
          ]}
        />
      </Section>

      <Callout icon="document" title="Where this reference comes from" action={<DownloadLink href="/contracts/eigna-public-rest.openapi.json">OpenAPI file</DownloadLink>}>
        It is built from the verified Protobuf contracts and published here as a file. The live gateway does not answer on{" "}
        <Term>/swagger</Term> or <Term>/openapi.json</Term>.
      </Callout>
    </>
  );
}
