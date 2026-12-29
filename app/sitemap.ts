import type { MetadataRoute } from "next";
import { postHref, posts } from "./content";
import { siteUrl } from "./seo";
import { toolHref, toolPages } from "./tools/catalog";

// Change this when the pages change. A date that moves on every build teaches crawlers to ignore it.
const updated = "2026-12-29";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", "/tools", ...toolPages.map((tool) => toolHref(tool.id))];
  return [
    ...pages.map((path) => ({ url: siteUrl + path, lastModified: updated })),
    ...posts.map((post) => ({ url: siteUrl + postHref(post), lastModified: post.updated })),
  ];
}
