/** Only pages of this site may post here. Browsers send Sec-Fetch-Site, and always Origin with a cross-site POST. */
export function sameOrigin(req) {
  const site = req.headers.get("sec-fetch-site");
  if (site && site !== "same-origin") return false;
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    return new URL(origin).host === (req.headers.get("x-forwarded-host") ?? req.headers.get("host"));
  } catch {
    return false;
  }
}

/** The body up to `max` bytes, without trusting Content-Length. Null when it is larger. */
export async function readBody(req, max) {
  if (Number(req.headers.get("content-length") ?? "0") > max) return null;
  if (!req.body) return "";
  const decoder = new TextDecoder();
  let text = "";
  let size = 0;
  for await (const chunk of req.body) {
    size += chunk.byteLength;
    if (size > max) return null;
    text += decoder.decode(chunk, { stream: true });
  }
  return text + decoder.decode();
}

/** Whom the rate limits count. Only used as a key in memory, never stored or logged. */
export const visitorOf = (req) => req.headers.get("x-real-ip") ?? req.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";

/**
 * Sliding windows per visitor, in memory. Each server instance counts for itself, so this stops a simple flood and
 * not a distributed one. It counts one attempt and returns how many seconds to wait, 0 when it is fine.
 */
export function createRateLimit(...windows) {
  const longest = Math.max(...windows.map((w) => w.ms));
  const hits = new Map();
  return function rateLimit(key, now = Date.now()) {
    const recent = (hits.get(key) ?? []).filter((t) => now - t < longest);
    for (const { ms, max } of windows) {
      const within = recent.filter((t) => now - t < ms);
      if (within.length >= max) {
        hits.set(key, recent);
        return Math.ceil((within[within.length - max] + ms - now) / 1000);
      }
    }
    recent.push(now);
    hits.delete(key);
    hits.set(key, recent);
    if (hits.size > 5000) hits.delete(hits.keys().next().value);
    return 0;
  };
}
