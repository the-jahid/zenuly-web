export type Kind = { name: string; replace: string };
export type Finding = { code: string; name: string; count: number; line: number; column: number; kept: number };
export type Part = { text: string; hidden?: { code: string; name: string; kept: boolean } };

const remove = (name: string): Kind => ({ name, replace: "" });
const space = (name: string): Kind => ({ name, replace: " " });
const newline = (name: string): Kind => ({ name, replace: "\n" });

const known: Record<number, Kind> = {
  0x00a0: space("No-break space"),
  0x00ad: remove("Soft hyphen"),
  0x034f: remove("Combining grapheme joiner"),
  0x061c: remove("Arabic letter mark"),
  0x115f: remove("Hangul choseong filler"),
  0x1160: remove("Hangul jungseong filler"),
  0x1680: space("Ogham space mark"),
  0x17b4: remove("Khmer inherent vowel"),
  0x17b5: remove("Khmer inherent vowel"),
  0x180e: remove("Mongolian vowel separator"),
  0x2000: space("En quad"),
  0x2001: space("Em quad"),
  0x2002: space("En space"),
  0x2003: space("Em space"),
  0x2004: space("Three-per-em space"),
  0x2005: space("Four-per-em space"),
  0x2006: space("Six-per-em space"),
  0x2007: space("Figure space"),
  0x2008: space("Punctuation space"),
  0x2009: space("Thin space"),
  0x200a: space("Hair space"),
  0x200b: remove("Zero-width space"),
  0x200c: remove("Zero-width non-joiner"),
  0x200d: remove("Zero-width joiner"),
  0x200e: remove("Left-to-right mark"),
  0x200f: remove("Right-to-left mark"),
  0x2028: newline("Line separator"),
  0x2029: newline("Paragraph separator"),
  0x202a: remove("Left-to-right embedding"),
  0x202b: remove("Right-to-left embedding"),
  0x202c: remove("Pop directional formatting"),
  0x202d: remove("Left-to-right override"),
  0x202e: remove("Right-to-left override"),
  0x202f: space("Narrow no-break space"),
  0x205f: space("Medium mathematical space"),
  0x2060: remove("Word joiner"),
  0x2061: remove("Function application"),
  0x2062: remove("Invisible times"),
  0x2063: remove("Invisible separator"),
  0x2064: remove("Invisible plus"),
  0x2066: remove("Left-to-right isolate"),
  0x2067: remove("Right-to-left isolate"),
  0x2068: remove("First strong isolate"),
  0x2069: remove("Pop directional isolate"),
  0x2800: space("Braille blank"),
  0x3000: space("Ideographic space"),
  0x3164: remove("Hangul filler"),
  0xfeff: remove("Byte order mark"),
  0xffa0: remove("Halfwidth Hangul filler"),
};

function lookup(point: number): Kind | undefined {
  if (known[point]) return known[point];
  if (point === 0x85) return newline("Next line control");
  if ((point < 0x20 && ![9, 10, 13].includes(point)) || (point >= 0x7f && point <= 0x9f))
    return remove("Control character");
  if ((point >= 0xfe00 && point <= 0xfe0f) || (point >= 0xe0100 && point <= 0xe01ef))
    return remove("Variation selector");
  if (point >= 0xe0000 && point <= 0xe007f) return remove("Tag character");
}

const emoji = /[\p{Extended_Pictographic}\p{Emoji_Modifier}\p{Regional_Indicator}\u20e3\ufe0f]/u;
const joiningScript =
  /[\p{Script=Arabic}\p{Script=Syriac}\p{Script=Mongolian}\p{Script=Devanagari}\p{Script=Bengali}\p{Script=Gurmukhi}\p{Script=Gujarati}\p{Script=Oriya}\p{Script=Tamil}\p{Script=Telugu}\p{Script=Kannada}\p{Script=Malayalam}\p{Script=Sinhala}\p{Script=Khmer}\p{Script=Myanmar}]/u;

/** Some hidden characters do real work: they build emoji and shape Persian or Hindi words. */
function isNeeded(chars: string[], index: number, inFlag: boolean) {
  const point = chars[index].codePointAt(0)!;
  const before = chars[index - 1] ?? "";
  const after = chars[index + 1] ?? "";
  if (point === 0x200d && emoji.test(before) && emoji.test(after)) return true;
  if ((point === 0x200d || point === 0x200c) && joiningScript.test(before)) return true;
  if (point >= 0xfe00 && point <= 0xfe0f) return emoji.test(before) || /[\d#*\p{S}\p{Script=Han}]/u.test(before);
  if (point >= 0xe0100 && point <= 0xe01ef) return /\p{Script=Han}/u.test(before);
  return inFlag;
}

const typography: Record<string, string> = {
  "\u2018": "'", "\u2019": "'", "\u201a": "'", "\u201c": '"', "\u201d": '"', "\u201e": '"',
  "\u2010": "-", "\u2011": "-", "\u2012": "-", "\u2013": "-", "\u2014": "-", "\u2212": "-", "\u2026": "...",
};

export function inspect(text: string, options: { straighten: boolean }) {
  const chars = Array.from(text);
  const findings = new Map<string, Finding>();
  const parts: Part[] = [];
  let clean = "";
  let plain = "";
  let line = 1;
  let column = 0;
  let inFlag = false;

  chars.forEach((char, index) => {
    const point = char.codePointAt(0)!;
    column++;
    const kind = lookup(point);
    const isTag = point >= 0xe0020 && point <= 0xe007f;
    // Flags such as Scotland are a black flag followed by tag characters.
    inFlag = isTag && (inFlag || chars[index - 1] === "\u{1f3f4}");
    if (kind) {
      const code = "U+" + point.toString(16).toUpperCase().padStart(4, "0");
      const kept = isNeeded(chars, index, inFlag);
      const entry = findings.get(code) ?? { code, name: kind.name, count: 0, line, column, kept: 0 };
      entry.count++;
      if (kept) entry.kept++;
      findings.set(code, entry);
      if (plain) parts.push({ text: plain });
      plain = "";
      parts.push({ text: char, hidden: { code, name: kind.name, kept } });
      clean += kept ? char : kind.replace;
    } else {
      plain += char;
      clean += (options.straighten && typography[char]) || char;
    }
    if (char === "\n") {
      line++;
      column = 0;
    }
  });
  if (plain) parts.push({ text: plain });
  const list = [...findings.values()].sort((a, b) => b.count - a.count);
  const total = list.reduce((sum, item) => sum + item.count, 0);
  const kept = list.reduce((sum, item) => sum + item.kept, 0);
  return { clean, parts, findings: list, total, kept };
}
