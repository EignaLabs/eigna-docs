import { useCallback, useEffect, useRef, useState } from "react";
import { excerpt, loadSections, search, termsOf } from "@/lib/search";
import { ENDPOINT, MAX_ANSWER, MAX_MESSAGES, MAX_QUESTION, MAX_TOTAL, NDJSON } from "../../../server/limits.js";
import { hasPersonalData } from "../../../server/personal-data.js";

/** Why an answer from the index stands where a written one was asked for. */
export type IndexReason = "offline" | "busy" | "unreachable" | "personal" | "declined";
export interface Message {
  id: number;
  role: "user" | "assistant";
  text: string;
  state: "streaming" | "done" | "stopped" | "cut";
  reason?: IndexReason;
}
export type Activity = "idle" | "thinking" | "answering";

type AnswerEvent = { type: "text"; text: string } | { type: "done"; stop: string } | { type: "error" };

/** The newest turns that fit the limits, starting with a question. */
function recent(messages: readonly Message[]) {
  const turns = messages
    .filter((m) => m.state !== "streaming" && m.text.trim())
    .map(({ role, text }) => ({ role, content: role === "assistant" ? text.slice(0, MAX_ANSWER) : text }));
  const out: typeof turns = [];
  let total = 0;
  for (let i = turns.length - 1; i >= 0; i -= 1) {
    total += turns[i].content.length;
    if (out.length >= MAX_MESSAGES || total > MAX_TOTAL) break;
    out.unshift(turns[i]);
  }
  while (out.length && out[0].role !== "user") out.shift();
  return out;
}

async function readStream(body: ReadableStream<Uint8Array>, onText: (t: string) => void) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  let end: AnswerEvent | null = null;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) return end;
    buffer += decoder.decode(value, { stream: true });
    const lines = buffer.split("\n");
    buffer = lines.pop() ?? "";
    for (const line of lines) {
      if (!line.trim()) continue;
      const event = JSON.parse(line) as AnswerEvent;
      if (event.type === "text") onText(event.text);
      else end = event;
    }
  }
}

/** The part of a section that answers: of a table only the rows that were asked for, of a text its beginning. */
function passage(text: string, terms: string[]): string {
  const sentences = text.split(/(?<=\.)\s+(?=[A-Z0-9])/);
  const rows = sentences.filter((s) => /^[^.:]{1,48}: \S/.test(s));
  if (rows.length >= 3 && rows.length >= sentences.length * 0.6) {
    // Short words such as "L" or "S" have to match as a whole.
    const matches = (row: string) =>
      terms.filter((t) => new RegExp(`(^|\\W)${t.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}${t.length < 3 ? "(\\W|$)" : ""}`, "i").test(row.split(":")[0])).length;
    const most = Math.max(...rows.map(matches));
    const asked = most > 0 ? rows.filter((row) => matches(row) === most) : [];
    if (asked.length) return asked.slice(0, 3).join("\n\n");
  }
  return text.length > 420 ? excerpt(text, terms, 420) : text;
}

/**
 * Without the written assistant, the docs answer for themselves: the best passage, its example, and where it stands.
 * Nothing is sent anywhere for this.
 */
export async function answerFromIndex(question: string, page: string): Promise<{ text: string; found: boolean }> {
  const sections = await loadSections();
  const hits = search(sections, question, { natural: true, limit: 4 });
  const aboutPage = /\b(this|here|diese[rs]?|hier|esta?|aquí)\b/i.test(question);
  const here = sections.find((s) => s.path === page);
  const best = aboutPage && here && page !== "/" ? here : hits[0]?.section;
  if (!best) {
    return { found: false, text: "The docs do not seem to cover that. Try other words, or start from one of these pages.\n\n[Getting started](/getting-started)\n[REST API reference](/api-reference)" };
  }
  const terms = termsOf(question, true);
  const text = passage(best.text, terms);
  // Of several examples the one that speaks of what was asked.
  const worth = (c: { title: string; text: string }) => terms.filter((t) => `${c.title} ${c.text}`.toLowerCase().includes(t)).length;
  const example = best.codes?.reduce((a, b) => (worth(b) > worth(a) ? b : a));
  const lines = example?.text.split("\n") ?? [];
  const sample = example ? `\n\n\`\`\`${example.lang}\n${lines.slice(0, 24).join("\n")}${lines.length > 24 ? "\n…" : ""}\n\`\`\`` : "";
  const links = [best, ...hits.map((h) => h.section).filter((s) => s.path !== best.path)]
    .slice(0, 3)
    .map((s) => `[${s.title === s.page ? s.page : `${s.page}: ${s.title}`}](${s.path})`);
  return { found: true, text: `${text}${sample}\n\n${links.join("\n")}` };
}

/**
 * The conversation. Nothing is stored: it lives in this hook only and is gone with the page. With the server route
 * each question is one request; without it, or when a request fails, the index answers, so there is always an answer.
 */
export function useChat(open: boolean, page: string) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [live, setLive] = useState<boolean | null>(null);
  const [activity, setActivity] = useState<Activity>("idle");
  const list = useRef<Message[]>([]);
  const seq = useRef(0);
  const abort = useRef<AbortController | null>(null);
  const generation = useRef(0);
  const status = useRef<Promise<boolean> | null>(null);

  const commit = useCallback((next: (ms: Message[]) => Message[]) => {
    list.current = next(list.current);
    setMessages(list.current);
  }, []);

  const check = useCallback(() => {
    status.current ??= fetch(ENDPOINT, { cache: "no-store" })
      .then(async (r) => r.ok && r.headers.get("content-type")?.includes("json") === true && ((await r.json()) as { status: string }).status === "ready")
      .catch(() => false)
      .then((ready) => {
        setLive(ready);
        return ready;
      });
    return status.current;
  }, []);

  useEffect(() => {
    if (!open) return;
    void check();
    loadSections().catch(() => {});
  }, [open, check]);
  useEffect(() => () => abort.current?.abort(), []);

  const send = useCallback(
    async (raw: string) => {
      const text = raw.trim().slice(0, MAX_QUESTION);
      if (!text || abort.current) return;
      const ctrl = new AbortController();
      abort.current = ctrl;
      const gen = generation.current;
      const before = list.current;
      const question: Message = { id: ++seq.current, role: "user", text, state: "done" };
      const replyId = ++seq.current;
      commit((ms) => [...ms, question, { id: replyId, role: "assistant", text: "", state: "streaming" }]);
      setActivity("thinking");
      const update = (patch: Partial<Message>) => {
        if (gen === generation.current) commit((ms) => ms.map((m) => (m.id === replyId ? { ...m, ...patch } : m)));
      };

      let reason: IndexReason | undefined;
      let written = "";
      let outcome: "done" | "cut" | "stopped" | "index" = "index";
      if (hasPersonalData(text)) reason = "personal";
      else if (await check()) {
        let frame = 0;
        try {
          const res = await fetch(ENDPOINT, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ messages: recent([...before, question]), page }),
            signal: ctrl.signal,
            cache: "no-store",
          });
          if (res.ok && res.body && res.headers.get("content-type")?.includes(NDJSON)) {
            const end = await readStream(res.body, (t) => {
              if (!written && gen === generation.current) setActivity("answering");
              written += t;
              frame ||= requestAnimationFrame(() => {
                frame = 0;
                update({ text: written });
              });
            });
            if (end?.type === "done" && end.stop === "max_tokens" && written.trim()) outcome = "cut";
            else if (end?.type === "done" && end.stop !== "refusal" && written.trim()) outcome = "done";
            else if (end?.type === "done" && end.stop === "refusal") {
              // Declined, after the fallback too: what was written is not an answer.
              reason = "declined";
              written = "";
            } else reason = "unreachable";
          } else reason = res.status === 429 ? "busy" : res.status === 503 ? "offline" : "unreachable";
        } catch {
          if (ctrl.signal.aborted) outcome = "stopped";
          else reason = "unreachable";
        } finally {
          cancelAnimationFrame(frame);
        }
      } else reason = "offline";

      if (gen !== generation.current) return;
      if (outcome === "done") update({ text: written, state: "done" });
      else if (written.trim()) update({ text: written, state: outcome === "stopped" ? "stopped" : "cut" });
      else if (outcome === "stopped") commit((ms) => ms.filter((m) => m.id !== replyId));
      else {
        const answer = await answerFromIndex(text, page).catch(() => ({ found: false, text: "The index of the docs could not be loaded. Check your connection and try again." }));
        // A beat, so the answer reads as one.
        await new Promise((r) => setTimeout(r, 420));
        if (gen !== generation.current) return;
        // The answer from the index is typed out like a written one: it arrives as text still being written, and is
        // done on the next frame, so the panel types it from the start.
        setActivity("answering");
        update({ text: answer.text, state: "streaming" });
        await new Promise((r) => requestAnimationFrame(() => r(null)));
        if (gen !== generation.current) return;
        update({ state: "done", reason: answer.found || reason === "personal" ? reason : undefined });
      }
      if (abort.current === ctrl) abort.current = null;
      setActivity("idle");
    },
    [check, commit, page],
  );

  const stop = useCallback(() => abort.current?.abort(), []);
  const reset = useCallback(() => {
    generation.current += 1;
    abort.current?.abort();
    abort.current = null;
    setActivity("idle");
    commit(() => []);
  }, [commit]);

  return { messages, live, activity, busy: activity !== "idle", send, stop, reset };
}
