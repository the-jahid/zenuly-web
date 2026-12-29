import { toolMetadata, ToolPage, type ToolContent } from "../tool-page";
import { ListTool } from "./tool";

const content: ToolContent = {
  id: "column-to-comma-separated-list",
  title: "Column to Comma-Separated List, With SQL Quotes",
  description:
    "Paste a column from Excel or Google Sheets and get a comma-separated list. Add quotes for a SQL IN clause, make a JSON array, or remove duplicates.",
  intro:
    "Paste a column from Excel, Google Sheets, or a database. Get one list with the commas, quotes, and brackets you need.",
  category: "DeveloperApplication",
  steps: [
    "Copy the column in your spreadsheet and paste it on the left.",
    "Pick a preset: SQL IN list, JSON array, or plain commas.",
    "Change the separator, quotes, or brackets if you need something else.",
    "Copy the list.",
  ],
  sections: [
    {
      heading: "Making a list for a SQL IN clause",
      body: (
        <>
          <p>The SQL preset turns a column of IDs into text you can paste after IN:</p>
          <pre>
            <code>{`SELECT * FROM customers
WHERE code IN ('C-1001', 'C-1002', 'O''Brien', '00417');`}</code>
          </pre>
          <p>
            Two details save you from errors. An apostrophe inside a value is doubled, so <code>{"O'Brien"}</code> does
            not end the string early. Values are wrapped in single quotes, because standard SQL reads double quotes as
            column names.
          </p>
          <p>
            Use this for one-off queries that you run yourself. If the values come from users of your app, pass them
            as query parameters instead, so nobody can inject SQL.
          </p>
        </>
      ),
    },
    {
      heading: "Splitting long lists",
      body: (
        <p>
          Many Oracle versions stop at 1,000 values in one IN list and return error ORA-01795. Set “Values per list” to
          1000 to get several lists, then join them with OR. For tens of thousands of values, loading them into a
          temporary table and joining on it is usually faster in any database.
        </p>
      ),
    },
    {
      heading: "Numbers and leading zeros",
      body: (
        <p>
          “Leave numbers unquoted” only applies to real numbers such as 42 or 3.5. A value like 00417 keeps its quotes,
          because it is a code and would lose its zeros as a number. If the zeros are already gone, Excel removed them:
          format the column as text before you enter the values.
        </p>
      ),
    },
  ],
  faqs: [
    {
      question: "How do I turn a comma-separated list back into a column?",
      answer:
        "Choose “Back to a column”. The list is split on commas, semicolons, tabs, and pipes, and each value gets its own line that you can paste into a spreadsheet.",
    },
    {
      question: "Is there a way to do this inside Excel?",
      answer: (
        <>
          Yes. In Excel 2019 and later, <code>{'=TEXTJOIN(", ",TRUE,A1:A100)'}</code> joins a range. For SQL quotes, use{" "}
          <code>{`=TEXTJOIN(", ",TRUE,"'"&A1:A100&"'")`}</code>, but note that it does not double apostrophes and it quotes
          empty cells too.
        </>
      ),
    },
    {
      question: "How many rows can I paste?",
      answer:
        "There is no set limit. The work happens on your computer, so very large columns depend on its speed.",
    },
  ],
  related: ["json-formatter", "env-to-json", "case-converter"],
};

export const metadata = toolMetadata(content);

export default function Page() {
  return (
    <ToolPage content={content}>
      <ListTool />
    </ToolPage>
  );
}
