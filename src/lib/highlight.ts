/** A small tokenizer for the languages of the docs. It gives back text and a tint, never markup. */

export type Token = { text: string; tint?: "c" | "k" | "s" | "n" | "p" };

const words = (list: string) => new Set(list.split(" "));

const KEYWORDS: Record<string, Set<string>> = {
  protobuf: words("syntax package import option service rpc returns message enum oneof repeated optional map reserved extend stream true false string bool bytes int32 int64 uint32 uint64 sint32 sint64 double float"),
  ts: words("import from export const let async await for of if return new true false null function type interface"),
  rust: words("use pub async fn let mut if return await Ok Err Some None Result true false struct impl match mod crate"),
  python: words("import from async def with as for in if await return None True False not and or class"),
  bash: words("curl shasum buf pnpm cargo uv brew jq nc printf export eigna sh"),
  json: words("true false null"),
};

const COMMENT: Record<string, RegExp> = {
  protobuf: /^\/\/.*/,
  ts: /^\/\/.*/,
  rust: /^\/\/.*/,
  json: /^\/\/.*/,
  python: /^#.*/,
  bash: /^#.*/,
};

const STRING = /^(?:"(?:\\.|[^"\\])*"?|'(?:\\.|[^'\\])*'?|`(?:\\.|[^`\\])*`?)/;
const NUMBER = /^\b\d[\d_]*(?:\.\d+)?\b/;
const WORD = /^[A-Za-z_$][\w$-]*/;
const PLAIN_WORD = /^[A-Za-z_$][\w$]*/;
const PUNCTUATION = /^[{}[\]();,:.<>=+*/&|!?\\@%^~-]+/;
const SPACE = /^\s+/;

export function normalizeLanguage(name: string): string {
  const n = name.toLowerCase();
  if (n.startsWith("ts") || n.startsWith("type")) return "ts";
  if (n.startsWith("py")) return "python";
  if (n.startsWith("rust") || n === "rs") return "rust";
  if (n === "sh" || n === "shell" || n === "curl" || n === "bash") return "bash";
  if (n.startsWith("proto")) return "protobuf";
  if (n === "json" || n === "jsonc") return "json";
  return "text";
}

export function tokenize(line: string, language: string): Token[] {
  if (language === "text" || !line) return [{ text: line }];
  const out: Token[] = [];
  const keywords = KEYWORDS[language];
  let rest = line;
  let before = "";
  const push = (text: string, tint?: Token["tint"]) => {
    const last = out.at(-1);
    if (last && last.tint === tint) last.text += text;
    else out.push({ text, tint });
    before = text;
    rest = rest.slice(text.length);
  };
  while (rest) {
    const space = rest.match(SPACE)?.[0];
    if (space) {
      push(space);
      continue;
    }
    // In a shell a hash only starts a comment after a space, and a URL is not a comment either.
    const comment = /^$|\s$/.test(before) ? rest.match(COMMENT[language])?.[0] : undefined;
    if (comment) {
      push(comment, "c");
      continue;
    }
    const string = rest.match(STRING)?.[0];
    if (string) {
      const isKey = language === "json" && /^\s*:/.test(rest.slice(string.length));
      push(string, isKey ? "k" : "s");
      continue;
    }
    const number = rest.match(NUMBER)?.[0];
    if (number) {
      push(number, "n");
      continue;
    }
    const word = rest.match(language === "bash" ? WORD : PLAIN_WORD)?.[0];
    if (word) {
      push(word, keywords?.has(word) ? "k" : undefined);
      continue;
    }
    const flag = language === "bash" ? rest.match(/^--?[A-Za-z][\w-]*/)?.[0] : undefined;
    if (flag && /\s$/.test(before)) {
      push(flag, "n");
      continue;
    }
    const mark = rest.match(PUNCTUATION)?.[0];
    push(mark ? mark[0] : rest[0], mark ? "p" : undefined);
  }
  return out;
}
