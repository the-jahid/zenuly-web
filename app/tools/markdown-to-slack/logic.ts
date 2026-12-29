export type Target = "api" | "paste";

// Private-use characters hold finished pieces so later rules cannot touch them.
const OPEN = "\uE000";
const CLOSE = "\uE001";
const STAR = "\uE002";

const escapeText = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

function inline(source: string, target: Target): string {
  const kept: string[] = [];
  const keep = (text: string) => OPEN + (kept.push(text) - 1) + CLOSE;
  const safe = target === "api" ? escapeText : (text: string) => text;
  const link = (label: string, url: string) => {
    const name = label.replace(/[*_~`]/g, "").trim();
    if (!name || name === url) return keep(target === "api" ? `<${escapeText(url)}>` : url);
    return target === "api"
      ? keep(`<${escapeText(url)}|${escapeText(name).replace(/\|/g, "¦")}>`)
      : `${name} (${keep(url)})`;
  };

  let text = source
    .replace(/[\uE000-\uE002]/g, "")
    .replace(/(`+)(.+?)\1(?!`)/g, (_, _ticks, code) => keep("`" + safe(code.trim()) + "`"))
    .replace(/\\([\\`*_{}[\]()#+\-.!~|>])/g, (_, char) => keep(safe(char)))
    .replace(/!?\[([^\]]*)\]\(\s*<?((?:[^\s()<>]|\([^\s()]*\))+)>?(?:\s+["'][^)]*["'])?\s*\)/g, (_, label, url) =>
      link(label, url),
    )
    .replace(/<((?:https?:\/\/|mailto:)[^>\s]+)>/g, (_, url) => link("", url))
    .replace(/https?:\/\/[^\s<>\uE000]+/g, (url) => keep(safe(url)));

  text = safe(text)
    .replace(/(\*\*\*|___)(?=\S)(.+?)(?<=\S)\1/g, `${STAR}_$2_${STAR}`)
    .replace(/\*\*(?=\S)(.+?)(?<=\S)\*\*/g, `${STAR}$1${STAR}`)
    .replace(/(?<!\w)__(?=\S)(.+?)(?<=\S)__(?!\w)/g, `${STAR}$1${STAR}`)
    .replace(/(?<![\w*])\*(?=[^\s*])([^*]+?)(?<=\S)\*(?![\w*])/g, "_$1_")
    .replace(/~~(?=\S)(.+?)(?<=\S)~~/g, "~$1~")
    .replaceAll(STAR, "*");

  // Escaped characters can sit inside a link label, so unwrap until nothing is left.
  const held = new RegExp(`${OPEN}(\\d+)${CLOSE}`, "g");
  while (text.includes(OPEN)) text = text.replace(held, (_, index) => kept[+index]);
  return text;
}

const isDivider = (line = "") => /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/.test(line) && line.includes("-");
const cells = (row: string) =>
  row
    .trim()
    .replace(/^\||\|$/g, "")
    .split(/(?<!\\)\|/)
    .map((cell) =>
      cell
        .trim()
        .replace(/\\\|/g, "|")
        .replace(/!?\[([^\]]*)\]\(([^)]*)\)/g, "$1")
        .replace(/(\*\*|__|~~|`)(.+?)\1/g, "$2"),
    );

function table(rows: string[], target: Target) {
  const data = rows.map(cells);
  const columns = Math.max(...data.map((row) => row.length));
  const widths = Array.from({ length: columns }, (_, i) =>
    Math.max(...data.map((row) => Array.from(row[i] ?? "").length)),
  );
  const lines = data.map((row) =>
    widths.map((width, i) => (row[i] ?? "") + " ".repeat(width - Array.from(row[i] ?? "").length)).join("  ").trimEnd(),
  );
  lines.splice(1, 0, widths.map((width) => "-".repeat(width)).join("  "));
  const text = lines.join("\n");
  return "```\n" + (target === "api" ? escapeText(text) : text) + "\n```";
}

export function toSlack(markdown: string, target: Target) {
  const lines = markdown.replace(/\r\n?/g, "\n").split("\n");
  const output: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fence = /^\s*(`{3,}|~{3,})/.exec(line)?.[1];
    if (fence) {
      const code: string[] = [];
      while (++i < lines.length && !lines[i].trim().startsWith(fence)) code.push(lines[i]);
      const text = code.join("\n");
      output.push("```", target === "api" ? escapeText(text) : text, "```");
      continue;
    }
    if (line.includes("|") && lines[i + 1]?.includes("|") && isDivider(lines[i + 1])) {
      const rows = [line];
      i++;
      while (lines[i + 1]?.includes("|") && lines[i + 1].trim()) rows.push(lines[++i]);
      output.push(table(rows, target));
      continue;
    }
    if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(line)) {
      output.push("──────────");
      continue;
    }
    const heading = /^\s{0,3}#{1,6}\s+(.+?)\s*#*\s*$/.exec(line);
    if (heading) {
      const title = inline(heading[1].replace(/(\*\*|__)(.+?)\1/g, "$2"), target);
      output.push(`*${title}*`);
      continue;
    }
    const quote = /^\s{0,3}((?:>\s?)+)(.*)$/.exec(line);
    if (quote) {
      output.push(`> ${inline(quote[2], target)}`.trimEnd());
      continue;
    }
    const item = /^(\s*)[-*+]\s+(?:\[([ xX])\]\s+)?(.*)$/.exec(line);
    if (item) {
      const depth = Math.floor(item[1].replace(/\t/g, "    ").length / 2);
      const bullet = item[2] ? (item[2] === " " ? "☐" : "☑") : depth ? "◦" : "•";
      output.push(`${"    ".repeat(Math.min(depth, 4))}${bullet} ${inline(item[3], target)}`);
      continue;
    }
    output.push(inline(line, target).trimEnd());
  }
  return output.join("\n");
}
