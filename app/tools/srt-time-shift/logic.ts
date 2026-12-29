export type Cue = { id: string; start: number; end: number; settings: string; text: string[] };
export type Format = "srt" | "vtt";

const clock = String.raw`(?:(\d+):)?(\d{1,2}):(\d{1,2})[,.](\d{1,3})`;
const timing = new RegExp(String.raw`^\s*${clock}\s*-->\s*${clock}(.*)$`);

const toMs = (h: string | undefined, m: string, s: string, ms: string) =>
  +(h ?? 0) * 3600000 + +m * 60000 + +s * 1000 + +ms.padEnd(3, "0");

export function parseSubtitles(source: string) {
  const lines = source.replace(/^\uFEFF/, "").split(/\r\n|\r|\n/);
  const format: Format = /^WEBVTT/.test(lines[0] ?? "") ? "vtt" : "srt";
  const cues: Cue[] = [];
  let open: Cue | null = null;
  let id = "";
  let header = false;
  let skipped = 0;
  lines.forEach((line, index) => {
    const match = timing.exec(line);
    if (match) {
      open = {
        id,
        start: toMs(match[1], match[2], match[3], match[4]),
        end: toMs(match[5], match[6], match[7], match[8]),
        settings: match[9].trim(),
        text: [],
      };
      cues.push(open);
      id = "";
      header = false;
      return;
    }
    const text = line.trim();
    if (!text) {
      open = null;
      header = false;
      return;
    }
    if (header) return;
    // A number, or a lone line after a blank one, right above a timing line is the cue's identifier.
    if (timing.test(lines[index + 1] ?? "") && (/^\d+$/.test(text) || !open)) {
      id = text;
      open = null;
      return;
    }
    if (open) (open as Cue).text.push(line);
    else if (format === "vtt" && /^(WEBVTT|NOTE|STYLE|REGION)\b/.test(text)) header = true;
    else skipped++;
  });
  return { cues, format, skipped };
}

/** new time = old time × scale + offset. Cues that would end before zero are dropped. */
export function retime(cues: Cue[], scale: number, offset: number) {
  return cues
    .map((cue) => ({
      ...cue,
      start: Math.max(0, Math.round(cue.start * scale + offset)),
      end: Math.round(cue.end * scale + offset),
    }))
    .filter((cue) => cue.end > 0);
}

/** Finds the stretch and shift that puts two lines at the times you heard them. */
export function syncPoints(first: [number, number], last: [number, number]) {
  const scale = (last[1] - first[1]) / (last[0] - first[0]);
  return Number.isFinite(scale) && scale > 0 ? { scale, offset: first[1] - first[0] * scale } : null;
}

const pad = (value: number, size = 2) => String(value).padStart(size, "0");

export function formatMs(ms: number, mark = ",") {
  return `${pad(Math.floor(ms / 3600000))}:${pad(Math.floor(ms / 60000) % 60)}:${pad(Math.floor(ms / 1000) % 60)}${mark}${pad(ms % 1000, 3)}`;
}

/** Accepts 62.5, 1:02.5, or 00:01:02,500. */
export function parseClock(text: string) {
  const match = /^\s*(?:(?:(\d+):)?(\d+):)?(\d+(?:[.,]\d+)?)\s*$/.exec(text);
  if (!match) return null;
  return Math.round((+(match[1] ?? 0) * 3600 + +(match[2] ?? 0) * 60 + +match[3].replace(",", ".")) * 1000);
}

function convertText(text: string, from: Format, to: Format) {
  if (from === to) return text;
  if (to === "vtt")
    return text
      .replace(/\{\\[^}]*\}|<\/?font[^>]*>/gi, "")
      .replace(/&(?!(?:amp|lt|gt|nbsp|lrm|rlm);)/g, "&amp;")
      .replace(/<(?!\/?[biu]>)/gi, "&lt;");
  return text
    .replace(/<(?!\/?[biu]>)[^>]*>/gi, "")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&(?:lrm|rlm);/g, "")
    .replace(/&amp;/g, "&");
}

export function serialize(cues: Cue[], from: Format, to: Format) {
  const mark = to === "vtt" ? "." : ",";
  const blocks = cues.map((cue, index) => {
    const label = to === "srt" ? String(index + 1) : from === "vtt" ? cue.id : "";
    const settings = from === "vtt" && to === "vtt" && cue.settings ? ` ${cue.settings}` : "";
    return [
      ...(label ? [label] : []),
      `${formatMs(cue.start, mark)} --> ${formatMs(cue.end, mark)}${settings}`,
      ...cue.text.map((line) => convertText(line, from, to)),
    ].join("\n");
  });
  if (to === "vtt") blocks.unshift("WEBVTT");
  return blocks.length ? blocks.join("\n\n") + "\n" : "";
}

/** Old subtitle files are often not UTF-8, which turns é into a broken character. */
export function decode(buffer: ArrayBuffer) {
  const bytes = new Uint8Array(buffer);
  if (bytes[0] === 0xff && bytes[1] === 0xfe) return new TextDecoder("utf-16le").decode(buffer);
  if (bytes[0] === 0xfe && bytes[1] === 0xff) return new TextDecoder("utf-16be").decode(buffer);
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(buffer);
  } catch {
    return new TextDecoder("windows-1252").decode(buffer);
  }
}
