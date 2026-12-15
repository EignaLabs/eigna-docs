/**
 * What does not belong in a chat: an email address, a key or token, a wallet address, an IBAN, the number of an
 * identity document, a phone, card or account number. The panel keeps such a question back; the server removes
 * anything that still arrives, so it never leaves this site. The same rules as on bots.eigna.ai.
 */

/** [pattern, case insensitive] */
const PATTERNS = [
  // email; the example addresses of the docs end in .test and pass
  [String.raw`[^\s@<>()[\]]+@(?![^\s@]*\.test\b)[^\s@<>()[\]]+\.[a-z]{2,}`, true],
  // an access key or token, by its usual prefix
  [String.raw`\b(?:sk|pk|rk|ghp|gho|ghs|eigna_pq1|eigna_live|eigna_test|xox[abprs])[-_][A-Za-z0-9_-]{12,}`, false],
  // a bearer token that is not a placeholder
  [String.raw`\bBearer\s+(?!EIGNA_|\$|YOUR|TOKEN)[A-Za-z0-9._-]{16,}`, false],
  // an account on an EVM chain
  [String.raw`\b0x[a-fA-F0-9]{40}\b`, false],
  // bitcoin addresses, new and old
  [String.raw`\bbc1[02-9ac-hj-np-z]{11,87}\b`, true],
  [String.raw`\b[13][a-km-zA-HJ-NP-Z1-9]{25,34}\b`, false],
  // a private or extended key
  [String.raw`\b[xyz](?:prv|pub)[a-zA-Z0-9]{50,}\b`, false],
  // IBAN
  [String.raw`\b[A-Z]{2}\d{2}(?: ?[A-Z0-9]{4}){3,7}(?: ?[A-Z0-9]{1,3})?\b`, false],
  // passport and ID card numbers
  [String.raw`\b[A-Z]{1,2} ?\d{6,8}\b`, false],
  // phone, card and account numbers
  [String.raw`\+?\d(?:[ ()-]{0,2}\d){8,}`, false],
];

const patterns = (global) => PATTERNS.map(([s, i]) => new RegExp(s, `${global ? "g" : ""}${i ? "i" : ""}`));

export const hasPersonalData = (text) => patterns(false).some((p) => p.test(text));

/** Replaces every match with a marker the reader never sees. */
export const removePersonalData = (text) => patterns(true).reduce((t, p) => t.replace(p, "[removed]"), text);
