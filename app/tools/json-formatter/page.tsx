import Link from "next/link";
import { toolMetadata, ToolPage, type ToolContent } from "../tool-page";
import { JsonTool } from "./tool";

const content: ToolContent = {
  id: "json-formatter",
  title: "JSON Formatter and Validator With Clear Errors",
  description:
    "Format, validate, or minify JSON in your browser. Get the exact line and a plain explanation of each mistake. Long ID numbers are never changed.",
  intro:
    "Paste messy JSON and get a clean version. If something is broken, you see the line, the column, and what to change.",
  category: "DeveloperApplication",
  privacy: "Runs in your browser. Your JSON is never sent to us.",
  steps: [
    "Paste your JSON on the left. It is checked as you type.",
    "If there is a mistake, read the message and jump to it. Fix it, and the next one is shown.",
    "Pick 2 spaces, 4 spaces, tabs, or one line.",
    "Copy or download the result.",
  ],
  sections: [
    {
      heading: "Mistakes it explains",
      body: (
        <>
          <p>Browsers report errors such as “Unexpected token”. This tool tells you what to do about it:</p>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Your JSON</th>
                  <th scope="col">What is wrong</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>
                    <code>{"[1, 2, 3,]"}</code>
                  </td>
                  <td>A comma after the last item</td>
                </tr>
                <tr>
                  <td>
                    <code>{"{'a': 1}"}</code>
                  </td>
                  <td>Single quotes, or curly quotes from a word processor</td>
                </tr>
                <tr>
                  <td>
                    <code>{"{a: 1}"}</code>
                  </td>
                  <td>A property name without quotes</td>
                </tr>
                <tr>
                  <td>
                    <code>{'{"ok": True}'}</code>
                  </td>
                  <td>Python spelling. JSON uses true, false, and null</td>
                </tr>
                <tr>
                  <td>
                    <code>{'{"path": "C:\\dir"}'}</code>
                  </td>
                  <td>A single backslash. Write two</td>
                </tr>
                <tr>
                  <td>
                    <code>{'{"a": 1} // note'}</code>
                  </td>
                  <td>A comment, which JSON does not allow</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            The guide on <Link href="/blog/fix-json-syntax-errors">finding JSON syntax errors</Link> shows how to track
            these down by hand.
          </p>
        </>
      ),
    },
    {
      heading: "Why long numbers matter",
      body: (
        <>
          <p>
            JavaScript is only exact for whole numbers up to 9,007,199,254,740,991. Formatters that use{" "}
            <code>JSON.parse</code> change longer ones without telling you:
          </p>
          <pre>
            <code>{`Your ID:            12345678901234567890
After JSON.parse:   12345678901234567000`}</code>
          </pre>
          <p>
            This tool only moves the spaces and line breaks. Every number stays as you wrote it, and you get a warning
            when one is too long. If the JSON comes from your own system, send such IDs as text in double quotes.
          </p>
        </>
      ),
    },
    {
      heading: "Repeated keys",
      body: (
        <p>
          <code>{'{"role": "user", "role": "admin"}'}</code> is accepted by most programs, but they keep only the last
          value. It often happens when two settings files are merged by hand. The tool keeps both in the result and tells
          you which key is repeated.
        </p>
      ),
    },
  ],
  faqs: [
    {
      question: "Does formatting change my data?",
      answer:
        "No. Only the spaces and line breaks between values change. The order of the keys, the numbers, and the text inside quotes stay the same.",
    },
    {
      question: "When should I minify JSON?",
      answer:
        "When a program sends or stores it and nobody has to read it. Removing the spaces makes the file smaller. Most servers also compress their responses, so the gain there is modest.",
    },
    {
      question: "Can it read JSON with comments, such as tsconfig.json?",
      answer:
        "It points out the comments, because they are not part of standard JSON. Some programs accept them in their own settings files. Remove them only if the program that reads the file complains.",
    },
  ],
  related: ["env-to-json", "invisible-character-detector", "column-to-comma-separated-list"],
};

export const metadata = toolMetadata(content);

export default function Page() {
  return (
    <ToolPage content={content}>
      <JsonTool />
    </ToolPage>
  );
}
