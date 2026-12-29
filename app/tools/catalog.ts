import {
  Bot,
  Braces,
  Captions,
  CaseSensitive,
  FileBraces,
  ImageIcon,
  ListOrdered,
  ListVideo,
  MapPinOff,
  MessageSquareText,
  Palette,
  Pipette,
  Ruler,
  ScanSearch,
  Text,
} from "lucide-react";

/** Tools that have a page of their own. Keep this list light: the search panel ships it to the browser. */
export const toolPages = [
  {
    id: "word-counter",
    name: "Word counter",
    summary: "Count words, characters, and reading time as you type.",
    icon: Text,
    group: "text",
  },
  {
    id: "color-palette-generator",
    name: "Color palette generator",
    summary: "Turn a single color into a set of shades and copy them as HEX or CSS.",
    icon: Palette,
    group: "design",
  },
  {
    id: "json-formatter",
    name: "JSON formatter",
    summary: "Validate, format, or compact JSON for your next project.",
    icon: Braces,
    group: "code",
  },
  {
    id: "image-resizer",
    name: "Image resizer",
    summary: "Scale a photo to the right width and download it as a JPEG, PNG, or WebP.",
    icon: ImageIcon,
    group: "publish",
  },
  {
    id: "case-converter",
    name: "Case converter",
    summary: "Switch between title case, sentence case, camelCase, and more.",
    icon: CaseSensitive,
    group: "text",
  },
  {
    id: "css-clamp-calculator",
    name: "CSS clamp() calculator",
    summary: "Get fluid type and spacing that scales between two screen widths, with a zoom check.",
    icon: Ruler,
    group: "design",
  },
  {
    id: "hex-to-oklch",
    name: "HEX to OKLCH converter",
    summary: "Convert one color or a whole stylesheet, and export a Tailwind v4 theme.",
    icon: Pipette,
    group: "design",
  },
  {
    id: "column-to-comma-separated-list",
    name: "Column to comma-separated list",
    summary: "Turn a spreadsheet column into a quoted list for SQL, JSON, or code.",
    icon: ListOrdered,
    group: "code",
  },
  {
    id: "env-to-json",
    name: ".env to JSON converter",
    summary: "Convert .env files to JSON or YAML and back, and catch values that will break.",
    icon: FileBraces,
    group: "code",
  },
  {
    id: "invisible-character-detector",
    name: "Invisible character detector",
    summary: "Find zero-width spaces and other hidden characters, then remove them safely.",
    icon: ScanSearch,
    group: "text",
  },
  {
    id: "markdown-to-slack",
    name: "Markdown to Slack converter",
    summary: "Rewrite Markdown so bold text, links, lists, and tables look right in Slack.",
    icon: MessageSquareText,
    group: "text",
  },
  {
    id: "ai-robots-txt-generator",
    name: "AI robots.txt generator",
    summary: "Block AI training crawlers and stay visible in AI search results.",
    icon: Bot,
    group: "publish",
  },
  {
    id: "youtube-chapters-checker",
    name: "YouTube chapters checker",
    summary: "Find out why your chapters are missing and copy a corrected list.",
    icon: ListVideo,
    group: "publish",
  },
  {
    id: "srt-time-shift",
    name: "SRT time shift",
    summary: "Move subtitles earlier or later, fix drift, and convert SRT to VTT.",
    icon: Captions,
    group: "publish",
  },
  {
    id: "remove-exif-data",
    name: "EXIF data remover",
    summary: "Strip GPS and camera details from photos without recompressing them.",
    icon: MapPinOff,
    group: "publish",
  },
] as const;

export type ToolPageInfo = (typeof toolPages)[number];
export type ToolSlug = ToolPageInfo["id"];

export const groups = [
  { id: "code", name: "Code and data" },
  { id: "text", name: "Writing and text" },
  { id: "design", name: "Design and CSS" },
  { id: "publish", name: "Images, video, and publishing" },
] as const;

export const toolHref = (id: ToolSlug) => `/tools/${id}` as const;
