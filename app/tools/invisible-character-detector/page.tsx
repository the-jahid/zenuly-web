import { toolMetadata, ToolPage, type ToolContent } from "../tool-page";
import { InvisibleTool } from "./tool";

const content: ToolContent = {
  id: "invisible-character-detector",
  title: "Invisible Character Detector and Remover",
  description:
    "Find zero-width spaces, no-break spaces, and other hidden Unicode characters in text or code. See where each one is and remove them without breaking emoji.",
  intro:
    "Paste text or code to see the characters your editor does not show. Then copy a clean version that leaves emoji and real words intact.",
  category: "DeveloperApplication",
  steps: [
    "Paste your text. Hidden characters are marked with their Unicode code.",
    "Look at the table for the name, the count, and the first position of each one.",
    "Copy the clean text, or clean it in place.",
  ],
  sections: [
    {
      heading: "The ones you are most likely to find",
      body: (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Character</th>
                <th scope="col">Where it comes from</th>
                <th scope="col">What the tool does</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>No-break space (U+00A0)</td>
                <td>Web pages, Word, and French punctuation</td>
                <td>Turns it into a normal space</td>
              </tr>
              <tr>
                <td>Zero-width space (U+200B)</td>
                <td>Web pages and chat apps, to allow a line break</td>
                <td>Removes it</td>
              </tr>
              <tr>
                <td>Byte order mark (U+FEFF)</td>
                <td>The start of files saved by some Windows programs</td>
                <td>Removes it</td>
              </tr>
              <tr>
                <td>Soft hyphen (U+00AD)</td>
                <td>PDFs and e-books</td>
                <td>Removes it</td>
              </tr>
              <tr>
                <td>Direction marks (U+200E, U+202E)</td>
                <td>Text that mixes English with Arabic or Hebrew</td>
                <td>Removes them</td>
              </tr>
            </tbody>
          </table>
        </div>
      ),
    },
    {
      heading: "Problems they cause",
      body: (
        <ul>
          <li>Code that looks right fails with “invalid or unexpected token”.</li>
          <li>Two identical-looking names do not match in a search, a spreadsheet lookup, or a database.</li>
          <li>A copied password or API key is rejected.</li>
          <li>
            Direction overrides can make source code display in a different order from how it runs. This trick is known
            as Trojan Source.
          </li>
          <li>Tag characters can carry a hidden message that people cannot see and an AI model can read.</li>
        </ul>
      ),
    },
    {
      heading: "Why some hidden characters should stay",
      body: (
        <p>
          Many cleaners delete every zero-width character. That splits 👩‍💻 into a woman and a laptop, and it changes the
          spelling of words in Persian and several Indian languages, where a joiner or non-joiner shapes the letters.
          This tool checks what is on either side first. If the character is part of an emoji or a word, it stays, and
          the table says how many were kept.
        </p>
      ),
    },
  ],
  faqs: [
    {
      question: "Do hidden characters prove that text was written by AI?",
      answer:
        "No. They also arrive when you copy from web pages, PDFs, and Word. Text without them can be written by AI, too. Removing them cleans your text, but it does not change what an AI detector concludes from the words.",
    },
    {
      question: "How do I type a zero-width space in a search box?",
      answer: (
        <>
          In VS Code, open Find, turn on regular expressions, and search for <code>{"\\u200B"}</code>. The same pattern
          works in JavaScript with the <code>g</code> flag.
        </>
      ),
    },
    {
      question: "Does it change my quotes and dashes?",
      answer:
        "Only if you tick the box. That option turns curly quotes, long dashes, and the single … character into plain keyboard characters, which helps when you paste code that a word processor has changed.",
    },
  ],
  related: ["word-counter", "json-formatter", "case-converter"],
};

export const metadata = toolMetadata(content);

export default function Page() {
  return (
    <ToolPage content={content}>
      <InvisibleTool />
    </ToolPage>
  );
}
