import { toolPages, type ToolPageInfo } from "./tools/catalog";

/** The full text of each guide is in blog/guides.tsx, which stays on the server. */
export const posts = [
  {
    id: "palette",
    slug: "color-palette-from-one-color",
    title: "How to Build a Color Palette From One Color",
    description:
      "Turn one HEX color into a working palette: two tints, two shades, a job for each, and the contrast checks that catch unreadable buttons.",
    alt: "",
    updated: "2026-12-29",
    category: "Design",
    name: "Build a color palette from one accent",
    summary: "Give each shade a job before you add another color.",
    tool: "color-palette-generator",
    related: ["hex-to-oklch", "css-clamp-calculator"],
  },
  {
    id: "resize",
    slug: "resize-images-for-blog",
    title: "What Size Should Blog Images Be? Width and Format",
    description:
      "Export blog images at twice the width of your column. See measured file sizes for WebP, JPEG, and PNG, and how to choose the width and quality.",
    alt: "Laptop on a long desk beside a window",
    updated: "2026-12-29",
    category: "Workflow",
    name: "Size images for a faster blog",
    summary: "A quick way to pick the right width and format for a post.",
    tool: "image-resizer",
    related: ["remove-exif-data"],
  },
  {
    id: "debug",
    slug: "fix-json-syntax-errors",
    title: "How to Find and Fix JSON Syntax Errors",
    description:
      "What 12 common JSON parser errors mean and how to fix each one, plus mistakes that load without an error and still break your data.",
    alt: "Code editor open on a laptop screen",
    updated: "2026-12-29",
    category: "Development",
    name: "Find the typo in a broken JSON file",
    summary: "Read parser errors and fix the small mistakes that stop a file from loading.",
    tool: "json-formatter",
    related: ["env-to-json", "invisible-character-detector"],
  },
] as const;

export type Post = (typeof posts)[number];
export const postHref = (post: Post) => `/blog/${post.slug}` as const;
export type Entry = Post | ToolPageInfo;
export const entries: Entry[] = [...toolPages, ...posts];
