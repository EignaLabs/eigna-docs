import { type FormEvent, type KeyboardEvent, useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Answer } from "@/components/assistant/Answer";
import { Spark } from "@/components/assistant/Spark";
import { type IndexReason, useChat } from "@/components/assistant/useChat";
import { Arrow, Icon } from "@/components/icons/Icon";
import { CopyButton } from "@/components/ui/CopyButton";
import { useRoute } from "@/lib/router";
import { pageMeta, resolveTopTab } from "@/lib/routes";
import { MAX_QUESTION } from "../../../server/limits.js";

const FROM_INDEX: Record<IndexReason, string> = {
  offline: "Found in the docs.",
  busy: "Found in the docs. The assistant has had many questions, try it again in a few minutes.",
  unreachable: "Found in the docs. The assistant could not be reached.",
  personal: "Found in the docs. Your question looked like it held a key or personal details, so it was not sent.",
  declined: "Found in the docs. The assistant could not answer this one.",
};

const THINKING = ["Reading your question", "Looking through the docs", "Writing the answer"];

/** Questions that fit the open page. */
function suggestionsFor(pathname: string): string[] {
  if (pathname.startsWith("/api-reference/op/")) return ["Show me this call in Python", "Which errors can this endpoint return?", "Which fields are required?"];
  if (pathname === "/architecture/acp") return ["How do I open a session from a script?", "Where is the session token?", "How do I pause agent control?"];
  if (pathname === "/architecture/plugins-mcp") return ["How do I add my own MCP server?", "How do I stop a tool from writing on its own?", "How do I call Eigna from my editor?"];
  if (pathname === "/architecture/specialist-models") return ["How do I call a specialist directly?", "What happens to the audio of a meeting?"];
  switch (resolveTopTab(pathname)) {
    case "security":
      return ["Can Eigna read my vault?", "What does the privacy firewall mask?", "How do I authenticate my app?"];
    case "rest":
      return ["How do I list my models?", "How do I stream a chat completion?", "What should I do on a 429?"];
    case "websockets":
      return ["How do I reconnect without duplicates?", "Show me a token stream in TypeScript", "What does the envelope hold?"];
    case "protobuf":
      return ["How do I generate a client with buf?", "How do I check a digest?"];
    case "sdks":
      return ["Which SDK should I start with?", "How do retries work?", "Create a meeting note in Python"];
    default:
      return ["How do I make my first API call?", "How do I connect a script to a Bot?", "How do I add my own MCP server?"];
  }
}

const SHEET = "(max-width: 640px)";
const FOCUSABLE = "a[href], button:not([disabled]), textarea";

function Thinking() {
  const [at, setAt] = useState(0);
  useEffect(() => {
    const timer = window.setInterval(() => setAt((n) => Math.min(n + 1, THINKING.length - 1)), 2000);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <p className="da-thinking" aria-hidden="true">
      <Spark className="h-5" />
      <span key={at}>{THINKING[at]}</span>
    </p>
  );
}

function Panel({ id, chat, wide, onWide, onClose }: { id: string; chat: ReturnType<typeof useChat>; wide: boolean; onWide: () => void; onClose: (restoreFocus?: boolean) => void }) {
  const { pathname } = useRoute();
  const [draft, setDraft] = useState("");
  const [noteShown, setNoteShown] = useState(true);
  const [sheet] = useState(() => window.matchMedia(SHEET).matches);
  const panel = useRef<HTMLElement>(null);
  const field = useRef<HTMLTextAreaElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const content = useRef<HTMLDivElement>(null);
  const stick = useRef(true);
  const titleId = useId();
  const { messages, busy, activity, live } = chat;
  // The suggestions wait until the last answer has been typed out, so nothing moves under it while it is written.
  const [typing, setTyping] = useState(false);
  const lastAnswer = [...messages].reverse().find((m) => m.role === "assistant")?.id;
  const asked = new Set(messages.filter((m) => m.role === "user").map((m) => m.text.toLowerCase()));
  const suggestions = suggestionsFor(pathname)
    .filter((q) => !asked.has(q.toLowerCase()))
    .slice(0, messages.length ? 2 : 3);

  useEffect(() => {
    (sheet ? closeButton.current : field.current)?.focus({ preventScroll: true });
  }, [sheet]);

  useEffect(() => {
    const onKey = (e: globalThis.KeyboardEvent) => {
      if (e.key === "Escape" && !e.defaultPrevented && !document.querySelector("dialog[open]")) onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  // On a phone the sheet is modal: the page behind it holds still, and the sheet stays above the keyboard.
  useLayoutEffect(() => {
    const el = panel.current;
    const viewport = window.visualViewport;
    if (!el || !sheet) return;
    document.documentElement.style.overflow = "hidden";
    const fit = () => {
      if (!viewport) return;
      el.style.setProperty("--vv-top", `${Math.max(0, viewport.offsetTop)}px`);
      el.style.setProperty("--vv-h", `${viewport.height}px`);
    };
    fit();
    viewport?.addEventListener("resize", fit);
    viewport?.addEventListener("scroll", fit);
    return () => {
      document.documentElement.style.overflow = "";
      viewport?.removeEventListener("resize", fit);
      viewport?.removeEventListener("scroll", fit);
    };
  }, [sheet]);

  // Follows the answer while it is written, unless the reader has scrolled up.
  useEffect(() => {
    const el = log.current;
    if (!el || !content.current) return;
    const ro = new ResizeObserver(() => {
      if (stick.current) el.scrollTop = el.scrollHeight;
    });
    ro.observe(content.current);
    return () => ro.disconnect();
  }, []);

  const ask = (text: string) => {
    stick.current = true;
    void chat.send(text);
  };
  const submit = (e?: FormEvent) => {
    e?.preventDefault();
    if (!draft.trim() || busy) return;
    ask(draft);
    setDraft("");
    if (!sheet) field.current?.focus({ preventScroll: true });
  };
  const trap = (e: KeyboardEvent<HTMLElement>) => {
    if (e.key !== "Tab" || !sheet) return;
    const items = Array.from(e.currentTarget.querySelectorAll<HTMLElement>(FOCUSABLE));
    const at = document.activeElement;
    if (e.shiftKey && at === items[0]) {
      e.preventDefault();
      items.at(-1)?.focus();
    } else if (!e.shiftKey && at === items.at(-1)) {
      e.preventDefault();
      items[0]?.focus();
    }
  };

  return (
    <>
      <div className="da-scrim" aria-hidden="true" onClick={() => onClose()} />
      <section ref={panel} id={id} role="dialog" aria-modal={sheet || undefined} aria-labelledby={titleId} className="da-panel" data-wide={wide ? "" : undefined} onKeyDown={trap}>
        <div className="da-in flex items-center gap-1 border-b border-line py-3 pr-2.5 pl-5 max-sm:pt-5">
          <span className="mr-2.5 grid place-items-center" data-state={activity}>
            <Spark className="h-[22px]" />
          </span>
          <h2 id={titleId} className="cap min-w-0 flex-1 text-[16px] font-[400] tracking-[-0.008em]">
            Ask the docs
          </h2>
          {messages.length ? (
            <button
              type="button"
              className="icon-btn size-9"
              aria-label="Start over"
              title="Start over"
              onClick={() => {
                chat.reset();
                setTyping(false);
                stick.current = true;
                field.current?.focus({ preventScroll: true });
              }}
            >
              <Icon name="restart" size={17} />
            </button>
          ) : null}
          <button type="button" className="icon-btn size-9 max-sm:hidden" aria-label={wide ? "Make the panel smaller" : "Make the panel wider"} title={wide ? "Smaller" : "Wider"} onClick={onWide}>
            <Icon name={wide ? "shrink" : "expand"} size={16} />
          </button>
          <button ref={closeButton} type="button" className="icon-btn size-9 max-sm:size-11" aria-label="Close the assistant" onClick={() => onClose()}>
            <Icon name="close" size={18} />
          </button>
        </div>

        <div
          ref={log}
          role="log"
          aria-live="polite"
          aria-busy={busy || undefined}
          className="da-log da-in scroll-thin"
          onScroll={(e) => {
            const el = e.currentTarget;
            stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
          }}
        >
          <div ref={content} className="grid grid-cols-[minmax(0,1fr)] content-start gap-5 px-5 pt-6 pb-5">
            <p className="max-w-[30ch] text-[20px] leading-[1.36] font-light tracking-[-0.014em]">What are you building? I answer from these docs, with code you can use.</p>
            {messages.map((m) =>
              m.role === "user" ? (
                <p key={m.id} className="da-rise max-w-[86%] justify-self-end rounded-[16px] rounded-br-[6px] bg-fill-2 px-3.5 py-2.5 text-[15px] leading-[1.5] whitespace-pre-wrap [overflow-wrap:anywhere]">
                  {m.text}
                </p>
              ) : (
                <div key={m.id} className="da-rise min-w-0 text-[15px] leading-[1.6] text-[color-mix(in_srgb,var(--ink)_88%,transparent)] [overflow-wrap:anywhere]">
                  {m.state === "streaming" && !m.text ? (
                    <Thinking />
                  ) : (
                    <Answer text={m.text} streaming={m.state === "streaming"} onTyping={m.id === lastAnswer ? setTyping : undefined}>
                      <div className="da-rise -mt-1 flex items-center gap-3">
                        <p className="m-0 flex-1 text-[12.5px] leading-[1.45] text-faint">
                          {m.reason ? FROM_INDEX[m.reason] : m.state === "cut" ? "The answer broke off here. Ask again for the rest." : m.state === "stopped" ? "Stopped." : null}
                        </p>
                        <CopyButton text={m.text} label="Copy answer" className="-mr-2.5 h-8 shrink-0" />
                      </div>
                    </Answer>
                  )}
                </div>
              ),
            )}
            {suggestions.length && !busy && !typing ? (
              <div key={`${pathname}${messages.length}`} className="da-rise mt-1 grid">
                {suggestions.map((q) => (
                  <button key={q} type="button" onClick={() => ask(q)} className="group flex min-h-[48px] items-center justify-between gap-4 border-0 border-t border-solid border-line bg-transparent px-0.5 py-2.5 text-left text-[14.5px] leading-[1.35] text-soft transition-colors duration-200 last:border-b hover:text-ink">
                    <span className="cap">{q}</span>
                    <Arrow />
                  </button>
                ))}
              </div>
            ) : null}
          </div>
        </div>

        <form className="da-in px-3 pt-1 pb-3" onSubmit={submit}>
          {noteShown && live !== null ? (
            <div className="mb-2 flex items-start gap-1.5 rounded-[14px] bg-fill py-2 pr-1.5 pl-3.5 text-[12.5px] leading-[1.45] text-soft">
              <p className="flex-1 py-1">
                {live ? "An AI writes the answers and can be wrong. Questions are sent to be answered, nothing is stored. Keep keys out of the chat." : "Answers come from the index of these docs. Nothing you type is sent or stored."}
              </p>
              <button type="button" aria-label="Hide this note" onClick={() => setNoteShown(false)} className="icon-btn size-7 rounded-[8px]">
                <Icon name="close" size={14} />
              </button>
            </div>
          ) : null}
          <div className="da-field">
            <textarea
              ref={field}
              name="question"
              rows={1}
              value={draft}
              maxLength={MAX_QUESTION}
              onChange={(e) => setDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key !== "Enter" || e.shiftKey || e.nativeEvent.isComposing) return;
                e.preventDefault();
                submit();
              }}
              placeholder={pathname === "/" ? "Ask about Eigna" : `Ask about ${pageMeta(pathname).title}`}
              aria-label="Your question"
              autoComplete="off"
              enterKeyHint="send"
            />
            {busy ? (
              <button type="button" className="da-send" data-stop="" aria-label="Stop" onClick={chat.stop}>
                <svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true">
                  <rect x="1" y="1" width="10" height="10" rx="2.5" fill="currentColor" />
                </svg>
              </button>
            ) : (
              <button type="submit" className="da-send" disabled={!draft.trim()} aria-label="Send">
                <Icon name="arrow-up" size={18} />
              </button>
            )}
          </div>
        </form>
      </section>
    </>
  );
}

/** The spark in the corner and the panel it opens. It knows the open page, and the conversation lives in memory only. */
export function Assistant({ open, question, askedAt, onOpen, onClose }: { open: boolean; question?: string; askedAt: number; onOpen: () => void; onClose: () => void }) {
  const { pathname } = useRoute();
  const chat = useChat(open, pathname);
  const [wide, setWide] = useState(false);
  const launcher = useRef<HTMLButtonElement>(null);
  const answered = useRef(0);
  const id = useId();
  const { send } = chat;

  // A question that came with the opening, from the search or a page, is asked at once.
  useEffect(() => {
    if (!open || !question || answered.current === askedAt) return;
    answered.current = askedAt;
    void send(question);
  }, [open, question, askedAt, send]);

  const close = useCallback(
    (restoreFocus = true) => {
      onClose();
      if (restoreFocus) launcher.current?.focus({ preventScroll: true });
    },
    [onClose],
  );

  return (
    <>
      {open ? <Panel id={id} chat={chat} wide={wide} onWide={() => setWide((w) => !w)} onClose={close} /> : null}
      <button
        ref={launcher}
        type="button"
        className="dock-btn da-launcher"
        data-state={chat.activity}
        data-open={open ? "" : undefined}
        onClick={() => (open ? close() : onOpen())}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        aria-label={open ? "Close the assistant" : "Ask the docs"}
      >
        <Spark />
      </button>
    </>
  );
}
