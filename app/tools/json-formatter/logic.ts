export type JsonError = { index: number; message: string };

const isSpace = (char: string) => char === " " || char === "\n" || char === "\r" || char === "\t";

/** Finds the first mistake and explains it. Returns null exactly when JSON.parse accepts the text. */
export function findError(text: string): JsonError | null {
  const stack: { close: "}" | "]"; at: number }[] = [];
  let state: "value" | "item" | "firstKey" | "key" | "colon" | "next" = "value";
  let comma = -1;
  let i = 0;

  const lineOf = (index: number) => text.slice(0, index).split("\n").length;
  const fail = (message: string, index = i): JsonError => ({ index, message });

  const readString = (): JsonError | null => {
    const start = i++;
    for (; i < text.length; i++) {
      const char = text[i];
      if (char === '"') {
        i++;
        return null;
      }
      if (char === "\n" || char === "\r") return fail("This text is missing its closing double quote.", start);
      if (char < " ") return fail("Text cannot contain a raw tab or control character. Write a tab as \\t.");
      if (char === "\\") {
        const next = text[i + 1] ?? "";
        if (next === "u" ? !/^[\da-f]{4}$/i.test(text.slice(i + 2, i + 6)) : !'"\\/bfnrt'.includes(next) || !next)
          return fail("This backslash does not start a valid escape. For a plain backslash, write two of them.");
        i++;
      }
    }
    return fail("This text is missing its closing double quote.", start);
  };

  for (;;) {
    while (i < text.length && isSpace(text[i])) i++;
    const char = text[i];
    if (char === undefined) {
      const open = stack.at(-1);
      if (open) return fail(`The ${open.close === "}" ? "{" : "["} on line ${lineOf(open.at)} is never closed.`, open.at);
      return state === "value" ? fail("There is no JSON here yet.") : null;
    }
    if (char === "/" && /[/*]/.test(text[i + 1] ?? "")) return fail("JSON has no comments. Remove this one.");
    if (/[\u00a0\u00ad\u200b-\u200f\u2028-\u202f\u2060\u3000\ufeff]/.test(char))
      return fail(`There is an invisible character here (U+${char.charCodeAt(0).toString(16).toUpperCase().padStart(4, "0")}). Delete it.`);

    const closing = char === "}" || char === "]";
    if (closing && comma >= 0 && (state === "key" || state === "value"))
      return fail("Remove this comma. JSON does not allow one after the last item.", comma);

    if (state === "firstKey" || state === "key") {
      if (char === "}" && state === "firstKey") {
        stack.pop();
        i++;
        state = "next";
        continue;
      }
      if (char !== '"')
        return fail(
          /['‘’“”]/.test(char)
            ? "Use straight double quotes around property names."
            : /[\p{L}_$]/u.test(char)
              ? "Property names need double quotes."
              : "A property name in double quotes should be here.",
        );
      const error = readString();
      if (error) return error;
      state = "colon";
    } else if (state === "colon") {
      if (char !== ":") return fail("A colon is missing after the property name.");
      i++;
      comma = -1;
      state = "value";
    } else if (state === "next") {
      const open = stack.at(-1);
      if (!open) return fail("The JSON ends before this point, so this part is extra.");
      if (char === ",") {
        comma = i++;
        state = open.close === "}" ? "key" : "value";
      } else if (char === open.close) {
        stack.pop();
        i++;
      } else if (closing) return fail(`This ${char} should be a ${open.close}, to match line ${lineOf(open.at)}.`);
      else return fail("A comma is missing before this.");
    } else {
      if (char === "]" && state === "item") {
        stack.pop();
        i++;
        state = "next";
        continue;
      }
      state = "next";
      if (char === '"') {
        const error = readString();
        if (error) return error;
      } else if (char === "{" || char === "[") {
        stack.push({ close: char === "{" ? "}" : "]", at: i++ });
        comma = -1;
        state = char === "{" ? "firstKey" : "item";
      } else {
        const word = /^[^\s,:{}[\]"'‘’“”]+/.exec(text.slice(i, i + 400))?.[0] ?? "";
        if (/^(true|false|null|-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?)$/.test(word) && word.length < 400) i += word.length;
        else if (/^-?\d+$/.test(word) && word.length === 400) i += /^-?\d+/.exec(text.slice(i))![0].length;
        else if (/['‘’“”]/.test(char)) return fail("Use straight double quotes around text.");
        else if (closing || char === ",") return fail("A value is missing here.");
        else if (/^-?0\d/.test(word)) return fail("Numbers cannot start with a zero. For a code such as 007, use double quotes.");
        else if (/^[-+.\d]/.test(word)) return fail(`${word.slice(0, 30)} is not written as a JSON number.`);
        else if (/^(true|false|null|none|nil)$/i.test(word))
          return fail(`Write ${/^n/i.test(word) ? "null" : word.toLowerCase()} instead of ${word}.`);
        else return fail(word ? `${word.slice(0, 30)} is not a JSON value. Text needs double quotes.` : "A value should be here.");
      }
    }
  }
}

export function locate(text: string, index: number) {
  const before = text.slice(0, index).split("\n");
  const column = before[before.length - 1].length + 1;
  const line = text.split("\n")[before.length - 1] ?? "";
  const from = Math.max(0, column - 41);
  return { line: before.length, column, excerpt: line.slice(from, from + 80), pointer: column - 1 - from };
}

const tokenPattern = /"(?:\\.|[^"\\])*"|[{}[\],:]|[^\s{}[\],:"]+/g;

/** Rearranges valid JSON without parsing the values, so long numbers and repeated keys survive. */
export function reformat(text: string, indent: string) {
  const tokens = text.match(tokenPattern) ?? [];
  if (!indent) return tokens.join("");
  const parts: string[] = [];
  let depth = 0;
  const newline = () => "\n" + indent.repeat(depth);
  for (let i = 0; i < tokens.length; i++) {
    const token = tokens[i];
    if (token === "{" || token === "[") {
      const next = tokens[i + 1];
      if (next === "}" || next === "]") {
        parts.push(token + next);
        i++;
      } else {
        depth++;
        parts.push(token, newline());
      }
    } else if (token === "}" || token === "]") {
      depth--;
      parts.push(newline(), token);
    } else if (token === ",") parts.push(token, newline());
    else if (token === ":") parts.push(": ");
    else parts.push(token);
  }
  return parts.join("");
}

/** Problems that are valid JSON but still cause trouble. */
export function findRisks(text: string) {
  const tokens = text.match(tokenPattern) ?? [];
  const keys: (Set<string> | null)[] = [];
  const repeated = new Set<string>();
  const long: string[] = [];
  tokens.forEach((token, i) => {
    if (token === "{") keys.push(new Set());
    else if (token === "[") keys.push(null);
    else if (token === "}" || token === "]") keys.pop();
    else if (token[0] === '"') {
      if (tokens[i + 1] !== ":") return;
      const key: string = JSON.parse(token);
      const seen = keys.at(-1);
      if (seen?.has(key)) repeated.add(key);
      seen?.add(key);
    } else if (/^-?\d{16,}$/.test(token) && BigInt(token) !== BigInt(Number.isFinite(Number(token)) ? Number(token) : 0)) long.push(token);
  });
  const risks: string[] = [];
  if (long.length)
    risks.push(
      `${long[0]} is too long for JavaScript, which would read it as ${String(Number(long[0]))}. It is kept exactly here. Put IDs like this in double quotes.${long.length > 1 ? ` The same goes for ${long.length - 1} more.` : ""}`,
    );
  if (repeated.size)
    risks.push(`${[...repeated].slice(0, 5).join(", ")} appears more than once in the same object. Most programs keep only the last one.`);
  return risks;
}
