import { toolMetadata, ToolPage, type ToolContent } from "../tool-page";
import { crawlers } from "./logic";
import { RobotsTool } from "./tool";

const uses = { training: "Training", search: "AI search", user: "On request" };

const content: ToolContent = {
  id: "ai-robots-txt-generator",
  title: "AI Robots.txt Generator: Block GPTBot and More",
  description:
    "Create robots.txt rules for GPTBot, ClaudeBot, Google-Extended, and other AI crawlers. Block model training and keep your links in AI search results.",
  intro:
    "Decide which AI companies may use your site. You can opt out of model training and still show up when people search with AI.",
  category: "DeveloperApplication",
  steps: [
    "Pick a preset, or tick the crawlers you want to block.",
    "Paste your current robots.txt if you have one, so your own rules are kept.",
    "Download the file and put it at the root of your site, for example example.com/robots.txt.",
    "Open that address in a browser to check that it is live.",
  ],
  sections: [
    {
      heading: "Training, search, and visits on request",
      body: (
        <>
          <p>AI companies run several crawlers, and blocking the wrong one can cost you visitors.</p>
          <ul>
            <li>
              <strong>Training crawlers</strong> collect pages that may be used to build models. Blocking them does not
              affect whether you appear in AI search.
            </li>
            <li>
              <strong>Search crawlers</strong> find pages that an assistant can show and link to. Block these and you may
              disappear from its results.
            </li>
            <li>
              <strong>Visits on request</strong> happen when a person asks an assistant about a page. Several companies
              say these visits may ignore robots.txt, because a person started them.
            </li>
          </ul>
          <p>
            Most sites that want to opt out of training should start with “Block training, keep AI search”.
          </p>
        </>
      ),
    },
    {
      heading: "Every crawler in this generator",
      body: (
        <>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Name in robots.txt</th>
                  <th scope="col">Company</th>
                  <th scope="col">Used for</th>
                  <th scope="col">What it does</th>
                </tr>
              </thead>
              <tbody>
                {crawlers.map(({ token, owner, purpose, note, mayIgnore }) => (
                  <tr key={token}>
                    <td>
                      <code>{token}</code>
                    </td>
                    <td>{owner}</td>
                    <td>{uses[purpose]}</td>
                    <td>
                      {note}
                      {mayIgnore && " May ignore robots.txt."}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p>
            Checked in December 2026 against the pages published by{" "}
            <a href="https://developers.openai.com/api/docs/bots">OpenAI</a>,{" "}
            <a href="https://support.claude.com/en/articles/8896518-does-anthropic-crawl-data-from-the-web-and-how-can-site-owners-block-the-crawler">
              Anthropic
            </a>
            , <a href="https://developers.google.com/search/docs/crawling-indexing/google-common-crawlers">Google</a>,{" "}
            <a href="https://support.apple.com/en-us/119829">Apple</a>,{" "}
            <a href="https://developers.facebook.com/docs/sharing/webmasters/web-crawlers">Meta</a>,{" "}
            <a href="https://developer.amazon.com/amazonbot">Amazon</a>,{" "}
            <a href="https://docs.perplexity.ai/guides/bots">Perplexity</a>, and{" "}
            <a href="https://commoncrawl.org/ccbot">Common Crawl</a>.
          </p>
        </>
      ),
    },
    {
      heading: "A trap with your existing rules",
      body: (
        <>
          <p>
            A crawler follows only the group that names it. As soon as you write a group for one crawler, it stops
            reading your <code>User-agent: *</code> rules.
          </p>
          <pre>
            <code>{`User-agent: *
Disallow: /admin/

User-agent: OAI-SearchBot
Allow: /`}</code>
          </pre>
          <p>
            This looks harmless, but it opens <code>/admin/</code> to OAI-SearchBot. That is why the generator writes
            nothing for the crawlers you allow. They keep following your general rules.
          </p>
        </>
      ),
    },
  ],
  faqs: [
    {
      question: "Does blocking Google-Extended remove me from Google Search?",
      answer:
        "Google-Extended is a separate token from Googlebot, which is the crawler for Search. Blocking Google-Extended leaves your Googlebot rules as they are.",
    },
    {
      question: "Will this remove my content from models that already exist?",
      answer: "No. It asks crawlers not to collect your pages from now on. It cannot pull back what was collected before.",
    },
    {
      question: "Is robots.txt enough to stop AI crawlers?",
      answer:
        "It is a request, and well-behaved crawlers follow it. Others can ignore it or hide who they are. For a hard block, use rules in your firewall or CDN. For private content, require a login.",
    },
  ],
  related: ["env-to-json", "remove-exif-data", "markdown-to-slack"],
};

export const metadata = toolMetadata(content);

export default function Page() {
  return (
    <ToolPage content={content}>
      <RobotsTool />
    </ToolPage>
  );
}
