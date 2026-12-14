// Limits and wire format of the docs assistant. The panel trims to them, the server enforces them again.

/** Characters in one question. */
export const MAX_QUESTION = 1200;
/** Characters of one earlier answer sent back as context. */
export const MAX_ANSWER = 6000;
/** Messages per request, questions and answers together. */
export const MAX_MESSAGES = 12;
/** Characters of all messages in one request. */
export const MAX_TOTAL = 18_000;
/** Bytes of one request body. */
export const MAX_BODY = 64 * 1024;

export const ENDPOINT = "/api/assistant";
export const NDJSON = "application/x-ndjson";
