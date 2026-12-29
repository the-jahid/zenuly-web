export type EnvEntry = { key: string; value: string; line: number };

/** Follows the rules of the dotenv package for Node: quotes, export prefixes, comments, multiline values. */
export function parseEnv(text: string) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r\n|\r|\n/);
  const entries: EnvEntry[] = [];
  const warnings: string[] = [];
  const seen = new Map<string, number>();

  for (let i = 0; i < lines.length; i++) {
    const number = i + 1;
    if (!lines[i].trim() || lines[i].trim().startsWith("#")) continue;
    const match = /^\s*(?:export\s+)?([^\s=]+)\s*=\s*(.*)$/.exec(lines[i]);
    if (!match) {
      warnings.push(`Line ${number} was skipped because it is not in KEY=value form.`);
      continue;
    }
    const key = match[1];
    let rest = match[2];
    let value: string;
    const quote = /^["'`]/.exec(rest)?.[0];
    if (quote) {
      const closing = quote === '"' ? /^"((?:\\[\s\S]|[^"\\])*)"/ : new RegExp(`^${quote}([^${quote}]*)${quote}`);
      let last = i;
      let found = closing.exec(rest);
      while (!found && last + 1 < lines.length) {
        rest += "\n" + lines[++last];
        found = closing.exec(rest);
      }
      if (found) {
        i = last;
        value = quote === '"' ? found[1].replace(/\\n/g, "\n").replace(/\\r/g, "\r") : found[1];
      } else {
        value = match[2].trim();
        warnings.push(`${key} on line ${number} opens with ${quote} but never closes it.`);
      }
    } else {
      const comment = rest.indexOf("#");
      value = (comment < 0 ? rest : rest.slice(0, comment)).trim();
      if (comment > 0 && !/\s/.test(rest[comment - 1])) {
        warnings.push(
          `${key} on line ${number} has a # in an unquoted value. dotenv for Node drops everything after it. Put the value in quotes.`,
        );
      }
    }
    if (!/^[A-Za-z_]\w*$/.test(key))
      warnings.push(`${key} on line ${number} is not a name that shells accept. Use letters, digits, and underscores.`);
    if (seen.has(key))
      warnings.push(`${key} is set on line ${seen.get(key)} and again on line ${number}. The later value is used here.`);
    seen.set(key, number);
    entries.push({ key, value, line: number });
  }
  return { entries, warnings };
}

type Json = string | number | boolean | null | Json[] | { [key: string]: Json };

function typed(value: string): Json {
  if (value === "true" || value === "false") return value === "true";
  if (/^-?(0|[1-9]\d{0,14})(\.\d+)?$/.test(value)) return Number(value);
  return value;
}

export function envToObject(entries: EnvEntry[], options: { types: boolean; nest: boolean }) {
  const root: { [key: string]: Json } = Object.create(null);
  for (const { key, value } of entries) {
    const path = options.nest ? key.split("__").filter(Boolean) : [key];
    if (!path.length) path.push(key);
    let target = root;
    for (const part of path.slice(0, -1)) {
      const next = target[part];
      target = (
        next && typeof next === "object" && !Array.isArray(next)
          ? next
          : (target[part] = Object.create(null))
      ) as typeof root;
    }
    target[path[path.length - 1]] = options.types ? typed(value) : value;
  }
  return root;
}

export function toYaml(value: { [key: string]: Json }, indent = ""): string {
  return Object.entries(value)
    .map(([key, item]) => {
      const name = /^[A-Za-z_][\w-]*$/.test(key) && !/^(y|n|yes|no|on|off|true|false|null)$/i.test(key) ? key : JSON.stringify(key);
      return item && typeof item === "object" && !Array.isArray(item)
        ? `${indent}${name}:\n${toYaml(item, indent + "  ")}`
        : `${indent}${name}: ${JSON.stringify(item)}`;
    })
    .join("\n");
}

/** The same keys with the values removed, ready to commit as .env.example. */
export const toExample = (entries: EnvEntry[]) =>
  [...new Set(entries.map((entry) => entry.key))].map((key) => `${key}=`).join("\n");

function quoteValue(value: string) {
  if (/^[\w.:/@%+,\-?&=~]*$/.test(value)) return value;
  if (!value.includes("'")) return `'${value}'`;
  if (!/["\\]/.test(value)) return `"${value.replace(/\n/g, "\\n").replace(/\r/g, "\\r")}"`;
  if (!value.includes("`")) return `\`${value}\``;
  return null;
}

export function jsonToEnv(text: string) {
  const data: unknown = JSON.parse(text);
  if (!data || typeof data !== "object" || Array.isArray(data))
    throw new Error("The top level needs to be a JSON object, like { \"PORT\": 3000 }.");
  const lines: string[] = [];
  const warnings: string[] = [];
  const walk = (object: object, prefix: string) => {
    for (const [name, item] of Object.entries(object)) {
      const key = prefix + name;
      if (item && typeof item === "object" && !Array.isArray(item)) {
        walk(item, key + "__");
        continue;
      }
      const value = item === null ? "" : typeof item === "object" ? JSON.stringify(item) : String(item);
      const quoted = quoteValue(value);
      if (quoted === null)
        warnings.push(`${key} mixes all three quote styles, which a .env file cannot hold. It was left out.`);
      else lines.push(`${key}=${quoted}`);
      if (!/^[A-Za-z_]\w*$/.test(key))
        warnings.push(`${key} is not a name that shells accept. Use letters, digits, and underscores.`);
    }
  };
  walk(data, "");
  return { output: lines.join("\n"), warnings };
}
