import { postHref, posts } from "../content";
import { siteUrl } from "../seo";
import { groups, toolHref, toolPages } from "../tools/catalog";

/** A plain-text index of the site for AI assistants that look for one (llmstxt.org). Google ignores it. */
export function GET() {
  const link = (name: string, path: string, about: string) => `- [${name}](${siteUrl}${path}): ${about}`;
  const lines = [
    "# Zenuly",
    "",
    "> Free browser tools and short practical guides for developers, designers, and creators.",
    "",
    "The tools are free and need no account. They run in the browser, so pasted text and chosen files stay on the visitor's device.",
    ...groups.flatMap((group) => [
      "",
      `## ${group.name}`,
      "",
      ...toolPages
        .filter((tool) => tool.group === group.id)
        .map((tool) => link(tool.name, toolHref(tool.id), tool.summary)),
    ]),
    "",
    "## Guides",
    "",
    ...posts.map((post) => link(post.name, postHref(post), post.description)),
    "",
  ];
  return new Response(lines.join("\n"), { headers: { "Content-Type": "text/plain; charset=utf-8" } });
}
