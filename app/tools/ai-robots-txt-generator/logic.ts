export type Purpose = "training" | "search" | "user";
export type Crawler = { token: string; owner: string; purpose: Purpose; note: string; mayIgnore?: boolean };

/** Tokens and purposes come from each company's own crawler page, read in December 2026. */
export const crawlers: Crawler[] = [
  { token: "GPTBot", owner: "OpenAI", purpose: "training", note: "Collects pages that may train OpenAI models." },
  { token: "ClaudeBot", owner: "Anthropic", purpose: "training", note: "Collects pages that may train Claude." },
  { token: "Google-Extended", owner: "Google", purpose: "training", note: "A control token for Gemini. It is separate from Googlebot and never crawls by itself." },
  { token: "Applebot-Extended", owner: "Apple", purpose: "training", note: "A control token for Apple’s models. It does not affect ranking in Apple’s search." },
  { token: "meta-externalagent", owner: "Meta", purpose: "training", note: "Trains Meta’s models and indexes content for its products." },
  { token: "Amazonbot", owner: "Amazon", purpose: "training", note: "Improves Amazon products and may train its models." },
  { token: "CCBot", owner: "Common Crawl", purpose: "training", note: "Builds an open web archive that anyone can use, AI labs included." },
  { token: "OAI-SearchBot", owner: "OpenAI", purpose: "search", note: "Lets ChatGPT search show and link to your pages." },
  { token: "Claude-SearchBot", owner: "Anthropic", purpose: "search", note: "Improves search results in Claude." },
  { token: "PerplexityBot", owner: "Perplexity", purpose: "search", note: "Lets Perplexity show and link to your pages." },
  { token: "meta-webindexer", owner: "Meta", purpose: "search", note: "Improves search results in Meta AI." },
  { token: "Amzn-SearchBot", owner: "Amazon", purpose: "search", note: "Improves search in Amazon products such as Alexa." },
  { token: "ChatGPT-User", owner: "OpenAI", purpose: "user", note: "Opens a page when someone asks ChatGPT about it.", mayIgnore: true },
  { token: "Claude-User", owner: "Anthropic", purpose: "user", note: "Opens a page when someone asks Claude about it." },
  { token: "Perplexity-User", owner: "Perplexity", purpose: "user", note: "Opens a page when someone asks Perplexity about it.", mayIgnore: true },
  { token: "meta-externalfetcher", owner: "Meta", purpose: "user", note: "Opens a link that someone gives to a Meta product.", mayIgnore: true },
  { token: "Amzn-User", owner: "Amazon", purpose: "user", note: "Fetches live answers for Alexa users.", mayIgnore: true },
];

export const tokensFor = (...purposes: Purpose[]) =>
  crawlers.filter((crawler) => purposes.includes(crawler.purpose)).map((crawler) => crawler.token);

/** Crawlers that the pasted file already has rules for. */
export function alreadyNamed(existing: string) {
  const agents = new Set(
    [...existing.matchAll(/^[ \t]*user-agent[ \t]*:[ \t]*([^\s#]+)/gim)].map((match) => match[1].toLowerCase()),
  );
  return crawlers.filter(({ token }) => agents.has(token.toLowerCase())).map(({ token }) => token);
}

export function buildRobots(options: { blocked: string[]; paths: string; existing: string; sitemap: string }) {
  const existing = options.existing.trim();
  const named = alreadyNamed(existing);
  const blocked = crawlers.map(({ token }) => token).filter((token) => options.blocked.includes(token) && !named.includes(token));
  const paths = options.paths
    .split(/[\s,]+/)
    .filter(Boolean)
    .map((path) => (/^[/*]/.test(path) ? path : "/" + path));
  const parts = [existing || "User-agent: *\nDisallow:"];
  if (blocked.length)
    parts.push(
      [
        "# AI crawlers",
        ...blocked.map((token) => `User-agent: ${token}`),
        ...(paths.length ? paths : ["/"]).map((path) => `Disallow: ${path}`),
      ].join("\n"),
    );
  const sitemap = options.sitemap.trim();
  if (sitemap && !existing.toLowerCase().includes(`sitemap: ${sitemap.toLowerCase()}`)) parts.push(`Sitemap: ${sitemap}`);
  return parts.join("\n\n") + "\n";
}
