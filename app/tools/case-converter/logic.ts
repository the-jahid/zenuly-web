const small = new Set("a an and as at but by for in nor of off on or per so the to up via vs yet".split(" "));

const capitalize = (word: string) => word.replace(/\p{L}/u, (letter) => letter.toUpperCase());

/** Words such as NASA keep their capitals, unless the whole text is in capitals. */
const acronymTest = (text: string, keep: boolean) => {
  const mixed = keep && /\p{Ll}/u.test(text);
  return (word: string) => mixed && /^\p{Lu}[\p{Lu}\p{N}]+$/u.test(word);
};

const wordPattern = /[\p{L}\p{N}][\p{L}\p{N}'’]*/gu;

function titleCase(text: string, keep: boolean, everyWord: boolean) {
  const isAcronym = acronymTest(text, keep);
  return text
    .split("\n")
    .map((line) => {
      const last = [...line.matchAll(wordPattern)].at(-1)?.index;
      return line.replace(wordPattern, (word, index: number) => {
        if (isAcronym(word)) return word;
        const before = line.slice(0, index);
        const inside = index !== last && before.trim() !== "" && !/[-:.!?—–“"(]\s*$/.test(before);
        const lower = word.toLowerCase();
        return !everyWord && inside && small.has(lower) ? lower : capitalize(lower);
      });
    })
    .join("\n");
}

function sentenceCase(text: string, keep: boolean) {
  const isAcronym = acronymTest(text, keep);
  return text
    .replace(wordPattern, (word) => (isAcronym(word) ? word : word.toLowerCase()))
    // The lookbehind skips abbreviations such as i.e. and a.m.
    .replace(/(^|(?:(?<!\p{L}\.\p{L})\.|[!?])["'”’)]*\s+|\n\s*)([^\p{L}\p{N}\n]*)(\p{L})/gu, (_, before, marks, letter) => before + marks + letter.toUpperCase())
    .replace(/(?<![\p{L}\p{N}.])i(?=$|[\s,;:!?'’)]|\.(?:\s|$))/gu, "I");
}

function split(line: string) {
  return (
    line
      .replace(/['’]/g, "")
      .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, "$1 $2")
      .replace(/(\p{Lu}+)(\p{Lu}\p{Ll})/gu, "$1 $2")
      .match(/[\p{L}\p{N}]+/gu) ?? []
  ).map((word) => word.toLowerCase());
}

/** Code styles turn every line into one name. */
const name = (join: (words: string[]) => string) => (text: string) =>
  text
    .split("\n")
    .map((line) => join(split(line)))
    .join("\n");

export const cases = {
  sentence: { label: "Sentence case", convert: sentenceCase },
  title: { label: "Title Case", convert: (text: string, keep: boolean) => titleCase(text, keep, false) },
  words: { label: "Capitalize Each Word", convert: (text: string, keep: boolean) => titleCase(text, keep, true) },
  upper: { label: "UPPERCASE", convert: (text: string) => text.toUpperCase() },
  lower: { label: "lowercase", convert: (text: string) => text.toLowerCase() },
  camel: { label: "camelCase", convert: name((words) => words.map((word, i) => (i ? capitalize(word) : word)).join("")) },
  pascal: { label: "PascalCase", convert: name((words) => words.map(capitalize).join("")) },
  snake: { label: "snake_case", convert: name((words) => words.join("_")) },
  kebab: { label: "kebab-case", convert: name((words) => words.join("-")) },
  constant: { label: "CONSTANT_CASE", convert: name((words) => words.join("_").toUpperCase()) },
} satisfies Record<string, { label: string; convert: (text: string, keep: boolean) => string }>;

export type CaseId = keyof typeof cases;
