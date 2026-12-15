import Anthropic from "@anthropic-ai/sdk";
import { createRateLimit, readBody, sameOrigin, visitorOf } from "../server/http.js";
import { MAX_ANSWER, MAX_BODY, MAX_MESSAGES, MAX_QUESTION, MAX_TOTAL, NDJSON } from "../server/limits.js";
import { removePersonalData } from "../server/personal-data.js";
import { PAGES, systemPrompt } from "../server/prompt.js";

/**
 * The docs assistant. GET says whether it can answer; POST streams an answer as newline-delimited JSON:
 * {"type":"text","text":"..."} and at the end {"type":"done","stop":"..."} or {"type":"error"}.
 *
 * Server only: ANTHROPIC_API_KEY (without it the status is "offline" and the panel answers from the docs index by
 * itself) and DOCS_ASSISTANT_MODEL (optional). It follows the assistant of bots.eigna.ai: this site only, JSON only,
 * limits on size and number, personal data removed before anything leaves, fixed rules. Nothing is stored, and no
 * words of a reader reach the log.
 */

export const config = { maxDuration: 60 };

const DEFAULT_MODEL = "claude-opus-5-5";
const model = () => {
  const wanted = process.env.DOCS_ASSISTANT_MODEL?.trim();
  return wanted && /^claude-[a-z0-9.-]{3,60}$/.test(wanted) ? wanted : DEFAULT_MODEL;
};

/**
 * A hard cap, thinking included (it is always on for this model). The length itself is set in the prompt; this only
 * keeps a long code answer from being cut off. A cut answer is marked as cut in the panel, never shown as whole.
 */
const MAX_TOKENS = 8192;

const perVisitor = createRateLimit({ ms: 60_000, max: 8 }, { ms: 3_600_000, max: 50 });
/** Whatever happens, one instance never answers more than this: a ceiling for the bill. */
const overall = createRateLimit({ ms: 60_000, max: 40 }, { ms: 3_600_000, max: 400 });

const NO_STORE = { "Cache-Control": "no-store" };
const answer = (status, code, headers) => Response.json({ status }, { status: code, headers: { ...NO_STORE, ...headers } });
const apiKey = () => process.env.ANTHROPIC_API_KEY?.trim() || null;

let client = null;
const anthropic = (key) => {
  client ??= new Anthropic({ apiKey: key, authToken: null, maxRetries: 1, timeout: 50_000 });
  return client;
};

// biome-ignore lint/suspicious/noControlCharactersInRegex: control characters are what is removed
const printable = (text) => text.replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "");

/** The conversation and the page from a request body, or the code that refuses it. */
export function parseRequest(raw) {
  let data;
  try {
    data = JSON.parse(raw);
  } catch {
    return 400;
  }
  const { messages, page } = typeof data === "object" && data !== null ? data : {};
  if (!Array.isArray(messages) || messages.length === 0) return 400;
  if (messages.length > MAX_MESSAGES) return 413;
  const turns = [];
  let total = 0;
  for (const m of messages) {
    const { role, content } = typeof m === "object" && m !== null ? m : {};
    if ((role !== "user" && role !== "assistant") || typeof content !== "string") return 400;
    const text = printable(content).trim();
    if (!text) return 400;
    if (text.length > (role === "user" ? MAX_QUESTION : MAX_ANSWER)) return 413;
    total += text.length;
    turns.push({ role, content: role === "user" ? removePersonalData(text) : text });
  }
  if (total > MAX_TOTAL) return 413;
  if (turns[0].role !== "user" || turns.at(-1).role !== "user") return 400;
  // Only a page of the docs is passed on, never free text.
  return { turns, page: PAGES.includes(page) ? page : "/" };
}

export async function GET() {
  return answer(apiKey() ? "ready" : "offline", 200);
}

export async function POST(req) {
  if (!sameOrigin(req)) return answer("rejected", 403);
  if (!req.headers.get("content-type")?.startsWith("application/json")) return answer("rejected", 415);

  const key = apiKey();
  if (!key) return answer("offline", 503);

  const wait = perVisitor(visitorOf(req)) || overall("all");
  if (wait > 0) return answer("rateLimited", 429, { "Retry-After": String(wait) });

  const raw = await readBody(req, MAX_BODY);
  if (raw === null) return answer("tooLong", 413);
  const parsed = parseRequest(raw);
  if (typeof parsed === "number") return answer(parsed === 413 ? "tooLong" : "invalid", parsed);

  const { turns, page } = parsed;
  const last = turns.at(-1);
  const messages = [...turns.slice(0, -1), { role: "user", content: `<page>${page}</page>\n${last.content}` }];

  const stream = anthropic(key).beta.messages.stream(
    {
      model: model(),
      max_tokens: MAX_TOKENS,
      // The same text for everyone, so it is cached. What changes (the page, the question) comes after it.
      system: [{ type: "text", text: systemPrompt, cache_control: { type: "ephemeral" } }],
      messages,
      output_config: { effort: "low" },
      // The docs cover security. If the model declines such a question, the API asks its recommended fallback model.
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
    },
    { signal: req.signal },
  );

  const encoder = new TextEncoder();
  const line = (event) => encoder.encode(`${JSON.stringify(event)}\n`);
  const body = new ReadableStream({
    async start(controller) {
      let stop = null;
      try {
        for await (const event of stream) {
          if (event.type === "content_block_delta" && event.delta.type === "text_delta") controller.enqueue(line({ type: "text", text: event.delta.text }));
          else if (event.type === "message_delta" && event.delta.stop_reason) stop = event.delta.stop_reason;
        }
        controller.enqueue(line({ type: "done", stop: ["end_turn", "max_tokens", "refusal"].includes(stop) ? stop : "other" }));
      } catch (error) {
        if (!req.signal?.aborted) {
          // Only what failed, never what was asked.
          console.error("[docs-assistant]", error instanceof Error ? error.name : "unknown error", error instanceof Anthropic.APIError ? (error.status ?? "") : "");
          controller.enqueue(line({ type: "error" }));
        }
      } finally {
        try {
          controller.close();
        } catch {
          // Already closed: the reader left.
        }
      }
    },
    cancel() {
      stream.abort();
    },
  });

  return new Response(body, { headers: { "Content-Type": `${NDJSON}; charset=utf-8`, "X-Accel-Buffering": "no", ...NO_STORE } });
}
