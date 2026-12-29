import { toolMetadata, ToolPage, type ToolContent } from "../tool-page";
import { SlackTool } from "./tool";

const content: ToolContent = {
  id: "markdown-to-slack",
  title: "Markdown to Slack Converter (mrkdwn)",
  description:
    "Convert Markdown to Slack mrkdwn. Fixes bold, links, headings, lists, and tables, with separate output for pasting into a message or sending through the API.",
  intro:
    "Slack has its own version of Markdown, so text from GitHub, Notion, or ChatGPT arrives full of stray symbols. This rewrites it for Slack.",
  category: "DeveloperApplication",
  steps: [
    "Paste your Markdown on the left.",
    "Say whether you will paste it into Slack or send it from a bot or webhook.",
    "Copy the result into Slack or your code.",
  ],
  sections: [
    {
      heading: "Markdown and Slack mrkdwn compared",
      body: (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Style</th>
                <th scope="col">Markdown</th>
                <th scope="col">Slack</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Bold</td>
                <td>
                  <code>**bold**</code>
                </td>
                <td>
                  <code>*bold*</code>
                </td>
              </tr>
              <tr>
                <td>Italic</td>
                <td>
                  <code>*italic*</code>
                </td>
                <td>
                  <code>_italic_</code>
                </td>
              </tr>
              <tr>
                <td>Strikethrough</td>
                <td>
                  <code>~~gone~~</code>
                </td>
                <td>
                  <code>~gone~</code>
                </td>
              </tr>
              <tr>
                <td>Link (API)</td>
                <td>
                  <code>[text](https://a.co)</code>
                </td>
                <td>
                  <code>{"<https://a.co|text>"}</code>
                </td>
              </tr>
              <tr>
                <td>Heading</td>
                <td>
                  <code>## Title</code>
                </td>
                <td>
                  No heading syntax, so it becomes <code>*Title*</code>
                </td>
              </tr>
              <tr>
                <td>List</td>
                <td>
                  <code>- item</code>
                </td>
                <td>
                  No list syntax, so it becomes <code>• item</code>
                </td>
              </tr>
              <tr>
                <td>Table</td>
                <td>Pipes and dashes</td>
                <td>Becomes an aligned code block</td>
              </tr>
            </tbody>
          </table>
        </div>
      ),
    },
    {
      heading: "Pasting and the API need different text",
      body: (
        <>
          <p>
            <strong>Pasting into a message.</strong> The <code>{"<url|text>"}</code> link format only works for apps, so
            links become the text with the address in parentheses. For the symbols to turn into formatting, open
            Slack’s preferences, go to Advanced, and switch on “Format messages with markup”.
          </p>
          <p>
            <strong>Sending from a bot or webhook.</strong> Links use Slack’s own format. The characters{" "}
            <code>&amp;</code>, <code>&lt;</code>, and <code>&gt;</code> are escaped, because Slack reads them as control
            characters. Use the result as the <code>text</code> field or in a <code>mrkdwn</code> text object. When you
            build JSON by hand, let your JSON library handle the line breaks and quotes.
          </p>
          <p>
            The rules come from{" "}
            <a href="https://docs.slack.dev/messaging/formatting-message-text">Slack’s formatting guide</a>. For apps,
            that guide also points to a separate Markdown block, which may save you the conversion.
          </p>
        </>
      ),
    },
  ],
  faqs: [
    {
      question: "Why does Slack show two asterisks around my bold text?",
      answer:
        "Slack uses one asterisk for bold and Markdown uses two. Slack treats the extra pair as ordinary text. Convert it first, or remove one asterisk from each side.",
    },
    {
      question: "Can I use the answers from ChatGPT or Claude?",
      answer:
        "Yes. Copy the answer as Markdown, usually with the copy button below it, and paste it here. Headings, lists, tables, and code blocks are all converted.",
    },
    {
      question: "What does not convert well?",
      answer:
        "Bold inside a word, wide tables on phones, and HTML tags. Images become links to the image. Code blocks lose their language label, since Slack’s format has no place for it.",
    },
  ],
  related: ["word-counter", "invisible-character-detector", "case-converter"],
};

export const metadata = toolMetadata(content);

export default function Page() {
  return (
    <ToolPage content={content}>
      <SlackTool />
    </ToolPage>
  );
}
