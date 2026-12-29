export type ListOptions = {
  split: "lines" | "any";
  delimiter: string;
  quote: "" | "'" | '"' | "`";
  wrap: "" | "()" | "[]" | "{}";
  escape: "double" | "backslash";
  dedupe: boolean;
  bareNumbers: boolean;
  chunk: number;
};

const isNumber = (item: string) => /^-?(0|[1-9]\d{0,14})(\.\d+)?$/.test(item);

function quoteItem(item: string, { quote, escape, bareNumbers }: ListOptions) {
  if (!quote || (bareNumbers && isNumber(item))) return item;
  if (escape === "backslash" && quote === '"') return JSON.stringify(item);
  const safe =
    escape === "double"
      ? item.replaceAll(quote, quote + quote)
      : item.replaceAll("\\", "\\\\").replaceAll(quote, "\\" + quote);
  return quote + safe + quote;
}

export function convertList(text: string, options: ListOptions) {
  const all = text
    .split(options.split === "lines" ? /\r\n|\r|\n/ : /[\r\n,;\t|]+/)
    .map((item) => item.trim())
    .filter(Boolean);
  const items = options.dedupe ? [...new Set(all)] : all;
  const size = options.chunk > 0 ? Math.floor(options.chunk) : Infinity;
  const lists: string[] = [];
  for (let start = 0; start < items.length; start += size) {
    const part = items.slice(start, size === Infinity ? undefined : start + size);
    const body = part.map((item) => quoteItem(item, options)).join(options.delimiter);
    lists.push((options.wrap[0] ?? "") + body + (options.wrap[1] ?? ""));
  }
  return {
    output: lists.join("\n\n"),
    count: items.length,
    duplicates: all.length - new Set(all).size,
    lists: lists.length,
  };
}
