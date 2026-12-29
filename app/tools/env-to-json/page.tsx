import { toolMetadata, ToolPage, type ToolContent } from "../tool-page";
import { EnvTool } from "./tool";

const content: ToolContent = {
  id: "env-to-json",
  title: ".env to JSON Converter (and JSON to .env)",
  description:
    "Convert a .env file to JSON or YAML, or JSON back to .env. Warns about duplicate keys and values cut off by a #. Your secrets stay in your browser.",
  intro:
    "Convert environment variables to JSON or YAML and back. You also get a warning when a value will not load the way you expect.",
  category: "DeveloperApplication",
  privacy: "Runs in your browser. Your keys and passwords are never sent to us or stored.",
  steps: [
    "Paste your .env file, or switch to JSON to .env.",
    "Pick JSON, YAML, or a .env.example with the values removed.",
    "Read the warnings, if there are any.",
    "Copy or download the result.",
  ],
  sections: [
    {
      heading: "The mistakes it catches",
      body: (
        <ul>
          <li>
            <strong>A # without quotes.</strong> In <code>PASSWORD=pa#ss</code>, the dotenv package for Node treats
            everything after the # as a comment, so your app gets <code>pa</code>. Write{" "}
            <code>{'PASSWORD="pa#ss"'}</code> instead.
          </li>
          <li>
            <strong>The same key twice.</strong> It is easy to miss in a long file, and only one of the values is used.
          </li>
          <li>
            <strong>A quote that never closes.</strong> This can swallow the lines below it.
          </li>
          <li>
            <strong>Names that shells reject,</strong> such as <code>MY-KEY</code> or <code>2FA_SECRET</code>.
          </li>
        </ul>
      ),
    },
    {
      heading: "Strings, numbers, and nested keys",
      body: (
        <>
          <p>
            Everything in a .env file is text. <code>PORT=3000</code> becomes <code>{'"3000"'}</code> in JSON, with
            quotes, because that is what your app would read. Turn on real types if the program that reads the JSON
            expects a number or true and false.
          </p>
          <p>
            Some tools, .NET among them, use a double underscore for nesting. With that option on, two flat keys become
            one object:
          </p>
          <pre>
            <code>{`DB__HOST=localhost        {
DB__PORT=5432       →       "DB": { "HOST": "localhost", "PORT": "5432" }
                          }`}</code>
          </pre>
          <p>Converting JSON to .env does the reverse, so nested settings survive a round trip.</p>
        </>
      ),
    },
    {
      heading: "Share the keys without the secrets",
      body: (
        <p>
          The .env.example output lists every key with an empty value. Commit that file so teammates know what to fill
          in, and keep the real .env in your .gitignore. If a real .env was ever pushed to a shared repository, change
          those passwords. Deleting the file does not remove it from the Git history.
        </p>
      ),
    },
  ],
  faqs: [
    {
      question: "Is it safe to paste secrets here?",
      answer:
        "The conversion runs in your browser and the text is not uploaded. You can check this yourself: open the network tab of your developer tools, or go offline after the page loads. If your company has a rule against pasting secrets into websites, follow the rule.",
    },
    {
      question: "Does it handle multiline values?",
      answer:
        "Yes. A private key that spans several lines works as long as it is inside quotes. In double quotes, \\n is also turned into a line break.",
    },
    {
      question: "What happens to comments?",
      answer: "They are dropped, because JSON has no comments. Keep the original file if you need them.",
    },
  ],
  related: ["json-formatter", "column-to-comma-separated-list", "invisible-character-detector"],
};

export const metadata = toolMetadata(content);

export default function Page() {
  return (
    <ToolPage content={content}>
      <EnvTool />
    </ToolPage>
  );
}
