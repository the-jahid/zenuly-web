const READING = 200;
const SPEAKING = 130;

/** Languages written without spaces between words. */
const unspaced = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}]/u;

function wordsIn(chunk: string) {
  if (!/[\p{L}\p{N}]/u.test(chunk)) return 0;
  if (!unspaced.test(chunk) || !("Segmenter" in Intl)) return 1;
  return [...new Intl.Segmenter(undefined, { granularity: "word" }).segment(chunk)].filter((part) => part.isWordLike).length;
}

export function countText(text: string) {
  const words = (text.match(/\S+/gu) ?? []).reduce((sum, chunk) => sum + wordsIn(chunk), 0);
  const characters = Array.from(text).length;
  const hasText = (part: string) => /[\p{L}\p{N}]/u.test(part);
  return {
    words,
    characters,
    withoutSpaces: Array.from(text.replace(/\s/gu, "")).length,
    sentences: text.split(/[.!?…]+["'”’)\]]*(?=\s|$)|[。！？]+|\n+/u).filter(hasText).length,
    paragraphs: text.split(/\n+/).filter(hasText).length,
    readingMinutes: Math.ceil(words / READING),
    speakingSeconds: Math.round((words / SPEAKING) * 60),
  };
}

const common = new Set(
  "a about after all also am an and any are as at be because been but by can could did do does for from get had has have he her him his how i if in into is it its just like me more my no not of on one or our out over she so some than that the their them then there these they this to up us was we were what when which who will with would you your".split(" "),
);

/** The words used most often, without filler such as "the" and "and". */
export function topWords(text: string, limit = 8) {
  const counts = new Map<string, number>();
  let total = 0;
  for (const [word] of text.toLowerCase().matchAll(/[\p{L}\p{N}]+(?:['’-][\p{L}\p{N}]+)*/gu)) {
    total++;
    if (word.length > 1 && !common.has(word.replace("’", "'").replace(/'(s|re|ll|ve|d|m|t)$/, "")))
      counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  return [...counts]
    .filter(([, count]) => count > 1)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([word, count]) => ({ word, count, share: (count / total) * 100 }));
}

export const limits = [
  { name: "SMS", max: 160 },
  { name: "X post", max: 280 },
  { name: "Search title", max: 60 },
  { name: "Search description", max: 155 },
  { name: "Instagram caption", max: 2200 },
  { name: "LinkedIn post", max: 3000 },
];
