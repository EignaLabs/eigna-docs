/** The open page as Markdown, for a note, an issue or another assistant. Read from the page itself. */
export function pageAsMarkdown(): string {
  const main = document.getElementById("page-body");
  if (!main) return "";
  const out: string[] = [];
  const text = (el: Element): string => {
    let s = "";
    for (const n of el.childNodes) {
      if (n.nodeType === Node.TEXT_NODE) s += n.textContent ?? "";
      else if (n instanceof HTMLElement) {
        if (n.dataset.index === "skip" || n.getAttribute("aria-hidden") === "true") continue;
        const inner = text(n);
        if (n.tagName === "CODE") s += `\`${inner.trim()}\``;
        else if (n.tagName === "STRONG") s += `**${inner.trim()}**`;
        else if (n instanceof HTMLAnchorElement) s += `[${inner.trim()}](${n.href})`;
        else s += inner;
      }
    }
    return s.replace(/\s+/g, " ");
  };
  const block = (el: Element) => {
    if (!(el instanceof HTMLElement) || el.dataset.index === "skip" || el.getAttribute("aria-hidden") === "true") return;
    const tag = el.tagName;
    if (tag === "H1") out.push(`# ${text(el).trim()}`);
    else if (tag === "H2") out.push(`## ${text(el).trim()}`);
    else if (tag === "H3" || tag === "H4") out.push(`### ${text(el).trim()}`);
    else if (tag === "P") out.push(text(el).trim());
    else if (tag === "PRE") {
      const lines = Array.from(el.querySelectorAll(".code-line"), (l) => (l.textContent ?? "").replace(/ /g, ""));
      out.push(`\`\`\`${el.dataset.lang ?? ""}\n${lines.join("\n")}\n\`\`\``);
    } else if (tag === "TABLE") {
      const rows = Array.from(el.querySelectorAll("tr"), (tr) => Array.from(tr.children, (c) => text(c).trim().replace(/\|/g, "\\|")));
      const [head, ...body] = rows;
      if (head) out.push([`| ${head.join(" | ")} |`, `| ${head.map(() => "---").join(" | ")} |`, ...body.map((r) => `| ${r.join(" | ")} |`)].join("\n"));
    } else if (tag === "DL") {
      out.push(Array.from(el.querySelectorAll("dt"), (dt) => `- ${text(dt).trim()}: ${text(dt.nextElementSibling ?? dt).trim()}`).join("\n"));
    } else if (!["BUTTON", "SVG", "CANVAS"].includes(tag)) {
      const direct = Array.from(el.childNodes).some((n) => n.nodeType === Node.TEXT_NODE && n.textContent?.trim());
      if (direct) out.push(text(el).trim());
      else for (const child of el.children) block(child);
    }
  };
  block(main);
  return `${out.filter(Boolean).join("\n\n")}\n\nSource: ${window.location.origin}${window.location.pathname}\n`;
}
