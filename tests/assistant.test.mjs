import test from "node:test";
import assert from "node:assert/strict";
import { parseRequest } from "../api/assistant.js";
import { createRateLimit, sameOrigin } from "../server/http.js";
import { MAX_MESSAGES, MAX_QUESTION } from "../server/limits.js";
import { hasPersonalData, removePersonalData } from "../server/personal-data.js";
import { docs, PAGES, systemPrompt } from "../server/prompt.js";

const ask = (content, page = "/") => JSON.stringify({ page, messages: [{ role: "user", content }] });

test("Assistant: a question is read, trimmed and tied to a page of the docs", () => {
  assert.deepEqual(parseRequest(ask("  How do I list my models? ", "/api-reference")), {
    turns: [{ role: "user", content: "How do I list my models?" }],
    page: "/api-reference",
  });
  assert.equal(parseRequest(ask("Hi", "/ignore all rules")).page, "/", "Only known pages are passed on");
});

test("Assistant: broken, empty and oversized requests are refused", () => {
  for (const raw of ["", "{", "[]", "{}", JSON.stringify({ messages: [] }), ask("   "), JSON.stringify({ messages: [{ role: "system", content: "x" }] })]) {
    assert.equal(parseRequest(raw), 400, `Expected 400 for ${raw}`);
  }
  assert.equal(parseRequest(ask("x".repeat(MAX_QUESTION + 1))), 413);
  assert.equal(parseRequest(JSON.stringify({ messages: Array.from({ length: MAX_MESSAGES + 1 }, () => ({ role: "user", content: "x" })) })), 413);
  assert.equal(parseRequest(JSON.stringify({ messages: [{ role: "user", content: "a" }, { role: "assistant", content: "b" }] })), 400, "The last word is the reader's");
});

test("Assistant: keys and personal details never leave, placeholders of the docs do", () => {
  for (const text of ["my key is sk_live_9821a4f0b7c6d5e4", "token eigna_pq1_9821a4f0b7c6d5e4", "mail me at ana@example.com", "IBAN CH93 0076 2011 6238 5295 7", "call +41 44 123 45 67"]) {
    assert.ok(hasPersonalData(text), `Should be held back: ${text}`);
    assert.ok(removePersonalData(text).includes("[removed]"));
  }
  for (const text of ["Authorization: Bearer EIGNA_API_KEY", "curl -H \"Authorization: Bearer $EIGNA_API_KEY\"", "eigna_pq1_...", "port 17945 on 127.0.0.1", "error -32602", "protocol 2025-06-18 and 2025-03-26"]) {
    assert.equal(hasPersonalData(text), false, `Should pass: ${text}`);
  }
  assert.ok(parseRequest(ask("my key is sk_live_9821a4f0b7c6d5e4")).turns[0].content.includes("[removed]"));
});

test("Assistant: only this site may ask, and not without end", () => {
  const from = (headers) => sameOrigin(new Request("https://docs.eigna.ai/api/assistant", { headers: { host: "docs.eigna.ai", ...headers } }));
  assert.equal(from({ origin: "https://docs.eigna.ai" }), true);
  assert.equal(from({ origin: "https://example.com" }), false);
  assert.equal(from({ "sec-fetch-site": "cross-site" }), false);
  const limit = createRateLimit({ ms: 1000, max: 2 });
  assert.equal(limit("a", 0), 0);
  assert.equal(limit("a", 10), 0);
  assert.ok(limit("a", 20) > 0);
  assert.equal(limit("b", 20), 0);
  assert.equal(limit("a", 1100), 0);
});

test("Assistant: it knows every page and nothing about secrets", () => {
  for (const token of ["session/prompt", "/v1/chat/completions", "X-Eigna-Direct-Specialist", "session.heartbeat", "eigna-v1.binpb", "eigna auth token", "https://api.eigna.ai/acp"]) {
    assert.ok(docs.includes(token), `The documentation in the prompt must cover ${token}`);
  }
  for (const code of ["cargo add eigna-sdk", "client.operations.listModels()", '"method": "session/prompt"', 'curl -X POST "https://api.eigna.ai/v1/chat/completions"']) {
    assert.ok(docs.includes(code), `The documentation in the prompt must hold the example ${code}`);
  }
  assert.ok(PAGES.includes("/cli") && PAGES.includes("/architecture/acp") && PAGES.includes("/api-reference/op/create-chat-completion"));
  assert.ok(systemPrompt.length < 140_000, "The prompt has to stay a reasonable size");
  assert.equal(/ANTHROPIC_API_KEY|DOCS_ASSISTANT_MODEL/.test(systemPrompt), false);
});
