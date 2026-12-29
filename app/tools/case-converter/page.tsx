import { toolMetadata, ToolPage, type ToolContent } from "../tool-page";
import { CaseTool } from "./tool";

const content: ToolContent = {
  id: "case-converter",
  title: "Case Converter: Title, Sentence, camelCase, More",
  description:
    "Convert text to title case, sentence case, uppercase, lowercase, camelCase, snake_case, or kebab-case. Names in capitals such as NASA stay as they are.",
  intro:
    "Change the capitals in a headline, a paragraph, or a list of variable names. Your original text stays next to the result.",
  category: "UtilitiesApplication",
  steps: [
    "Paste your text on the left.",
    "Pick a style. The result appears right away, and you can try others without losing your text.",
    "Copy the result.",
  ],
  sections: [
    {
      heading: "Every style with an example",
      body: (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Style</th>
                <th scope="col">Example</th>
                <th scope="col">Where it is used</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>Sentence case</td>
                <td>The story behind the name</td>
                <td>Body text, buttons, and many modern headlines</td>
              </tr>
              <tr>
                <td>Title case</td>
                <td>The Story Behind the Name</td>
                <td>Headlines, books, and films</td>
              </tr>
              <tr>
                <td>camelCase</td>
                <td>
                  <code>userFirstName</code>
                </td>
                <td>Variables in JavaScript and Java</td>
              </tr>
              <tr>
                <td>PascalCase</td>
                <td>
                  <code>UserFirstName</code>
                </td>
                <td>Classes and React components</td>
              </tr>
              <tr>
                <td>snake_case</td>
                <td>
                  <code>user_first_name</code>
                </td>
                <td>Python and database columns</td>
              </tr>
              <tr>
                <td>kebab-case</td>
                <td>
                  <code>user-first-name</code>
                </td>
                <td>CSS classes and web addresses</td>
              </tr>
              <tr>
                <td>CONSTANT_CASE</td>
                <td>
                  <code>USER_FIRST_NAME</code>
                </td>
                <td>Constants and environment variables</td>
              </tr>
            </tbody>
          </table>
        </div>
      ),
    },
    {
      heading: "Which words stay small in title case",
      body: (
        <>
          <p>
            Short articles, conjunctions, and prepositions are lowercase: a, an, the, and, but, or, for, in, of, on, to,
            and similar words of up to three letters. The first and last word always get a capital, and so does the word
            after a colon.
          </p>
          <p>
            Longer prepositions such as “with” and “from” are capitalized, as in AP style. Other style guides differ on
            these, so check yours if an editor will read the headline.
          </p>
        </>
      ),
    },
    {
      heading: "Names, acronyms, and variable lists",
      body: (
        <>
          <p>
            Many converters turn NASA into Nasa. Here, words written in capitals keep them, as long as the rest of your
            text is not in capitals too. Names such as iPhone or McDonald lose their inner capitals, so give those a quick
            look.
          </p>
          <p>
            The code styles treat every line as one name. Paste a list with <code>firstName</code>,{" "}
            <code>Last Name</code>, and <code>EMAIL_ADDRESS</code> on separate lines, and all three come out in the style
            you pick.
          </p>
        </>
      ),
    },
  ],
  faqs: [
    {
      question: "How do I fix text that I typed with Caps Lock on?",
      answer:
        "Paste it and choose Sentence case. Everything becomes lowercase except the first letter of each sentence and the word I. Then add the capitals back to names.",
    },
    {
      question: "Does it work with accents and other alphabets?",
      answer:
        "Yes. É becomes é, and Greek and Cyrillic work as well. Chinese, Japanese, and Arabic have no capital letters, so that text stays the same.",
    },
    {
      question: "Can I do this in Word, Google Docs, or Excel?",
      answer: (
        <>
          In Word, select the text and press Shift+F3. In Google Docs, open Format, then Text, then Capitalization. In
          Excel, use <code>=UPPER(A1)</code>, <code>=LOWER(A1)</code>, or <code>=PROPER(A1)</code>.
        </>
      ),
    },
  ],
  related: ["word-counter", "column-to-comma-separated-list", "markdown-to-slack"],
};

export const metadata = toolMetadata(content);

export default function Page() {
  return (
    <ToolPage content={content}>
      <CaseTool />
    </ToolPage>
  );
}
