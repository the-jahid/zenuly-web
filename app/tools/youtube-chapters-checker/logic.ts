export type Chapter = { time: number; title: string };

const stamp = /(?<![\d:])(?:(\d{1,3}):)?(\d{1,3}):([0-5]\d)(?![\d:])/;

const seconds = (match: RegExpExecArray) => +(match[1] ?? 0) * 3600 + +match[2] * 60 + +match[3];

export function parseTime(text: string) {
  const match = stamp.exec(text.trim());
  return match ? seconds(match) : null;
}

/** Reads a chapter list in most of the shapes people write: bullets, brackets, times first or last. */
export function parseChapters(text: string) {
  const chapters: Chapter[] = [];
  let ignored = 0;
  for (const line of text.split(/\r\n|\r|\n/)) {
    if (!line.trim()) continue;
    const match = stamp.exec(line);
    if (!match) {
      ignored++;
      continue;
    }
    const before = line
      .slice(0, match.index)
      .replace(/^\s*(?:\d+[.)]\s*)?[\s\-*•[(–—]*/, "")
      .replace(/[\s\-–—:|[(]+$/, "");
    const after = line
      .slice(match.index + match[0].length)
      .replace(new RegExp(`^\\s*[-–—]\\s*${stamp.source}`), "")
      .replace(/^[\])\s\-–—:|]+/, "")
      .trim();
    chapters.push({ time: seconds(match), title: [before, after].filter(Boolean).join(" ") });
  }
  return { chapters, ignored };
}

const two = (value: number) => String(value).padStart(2, "0");

export function formatTime(total: number) {
  const hours = Math.floor(total / 3600);
  const rest = `${two(Math.floor((total % 3600) / 60))}:${two(total % 60)}`;
  return hours ? `${hours}:${rest}` : rest;
}

/** YouTube's published rules: start at 00:00, three or more, ascending, ten seconds or longer. */
export function findIssues(chapters: Chapter[], length: number | null) {
  const issues: string[] = [];
  if (!chapters.length) return ["No timestamps found. Write one chapter per line, like 01:30 Setup."];
  if (chapters[0].time !== 0) issues.push(`The first timestamp is ${formatTime(chapters[0].time)}. It has to be 00:00.`);
  if (chapters.length < 3)
    issues.push(`You have ${chapters.length} of the 3 timestamps that YouTube needs.`);
  chapters.forEach(({ time, title }, index) => {
    const name = `${formatTime(time)}${title ? ` ${title}` : ""}`;
    if (!title) issues.push(`${name} has no title.`);
    const next = chapters[index + 1];
    if (next && next.time < time) issues.push(`${formatTime(next.time)} ${next.title} comes after ${name}, so the list is out of order.`);
    else if (next && next.time - time < 10) issues.push(`“${name}” lasts ${next.time - time} seconds. The minimum is 10.`);
    if (length !== null && time >= length) issues.push(`“${name}” starts after the video ends.`);
    else if (length !== null && !next && length - time < 10)
      issues.push(`“${name}” lasts ${length - time} seconds before the video ends. The minimum is 10.`);
  });
  return issues;
}

export function fixChapters(chapters: Chapter[], options: { shift: number; sort: boolean; intro: boolean }) {
  let list = chapters.map(({ time, title }) => ({ title, time: time === 0 ? 0 : Math.max(0, time + options.shift) }));
  if (options.sort) list = list.toSorted((a, b) => a.time - b.time);
  if (options.intro && list.length && list[0].time > 0) {
    // A first chapter that starts within ten seconds would leave the intro too short, so move it instead.
    if (list[0].time < 10) list[0] = { ...list[0], time: 0 };
    else list.unshift({ time: 0, title: "Intro" });
  }
  return list;
}

export function videoId(url: string) {
  return /(?:youtu\.be\/|[?&]v=|\/(?:shorts|embed|live)\/)([\w-]{11})(?![\w-])/.exec(url)?.[1] ?? null;
}
