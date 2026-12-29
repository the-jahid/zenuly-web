import { toolMetadata, ToolPage, type ToolContent } from "../tool-page";
import { WordTool } from "./tool";

const content: ToolContent = {
  id: "word-counter",
  title: "Word Counter With Characters and Reading Time",
  description:
    "Count words, characters, sentences, and paragraphs as you type. See reading and speaking time, and check if your text fits an X post, SMS, or search title.",
  intro:
    "Type or paste your text to count words and characters. You also see how long it takes to read, and whether it fits where you want to post it.",
  category: "UtilitiesApplication",
  privacy: "Runs in your browser. Your text is never sent to us or saved.",
  steps: [
    "Paste your text or start typing. The numbers update as you go.",
    "Check the bars to see how much room is left for a post, a message, or a search title.",
    "Look at the words you use most and replace the ones you repeat too often.",
  ],
  sections: [
    {
      heading: "How everything is counted",
      body: (
        <ul>
          <li>
            <strong>Words</strong> are groups of characters with a space on each side. “Follow-up” is one word, and a dash
            standing alone is not counted. Chinese, Japanese, and Thai are split into words even though they are written
            without spaces.
          </li>
          <li>
            <strong>Characters</strong> include spaces and line breaks. The count without spaces is shown next to it,
            because some translators and publishers use that one.
          </li>
          <li>
            <strong>Sentences</strong> end with a period, question mark, or exclamation point. An abbreviation such as
            “Dr.” can add one too many.
          </li>
          <li>
            <strong>Paragraphs</strong> are lines that contain text.
          </li>
        </ul>
      ),
    },
    {
      heading: "Reading time and speaking time",
      body: (
        <>
          <p>
            Reading time assumes 200 words per minute and rounds up, so a 1,000-word post shows “5 min read”. That is on
            the careful side. Many adults read faster, and technical text takes longer.
          </p>
          <p>
            Speaking time assumes 130 words per minute, a calm pace for a talk or a voice-over. A five-minute speech is
            about 650 words. Leave some room for pauses and slides.
          </p>
        </>
      ),
    },
    {
      heading: "What the limits mean",
      body: (
        <ul>
          <li>
            <strong>X post, 280.</strong> X counts every link as 23 characters and most emoji as 2, so its own number can
            differ a little from this one.
          </li>
          <li>
            <strong>SMS, 160.</strong> One emoji or special character lowers this to 70, and a longer text is sent as
            several messages.
          </li>
          <li>
            <strong>Search title, 60, and description, 155.</strong> Google has no fixed limit. It cuts off text that is
            too wide for the screen, and these lengths usually fit.
          </li>
        </ul>
      ),
    },
  ],
  faqs: [
    {
      question: "How many pages is 1,000 words?",
      answer:
        "About two pages with single spacing, or four with double spacing, in a 12-point font with normal margins.",
    },
    {
      question: "Why is the number different from Word or Google Docs?",
      answer:
        "Each program has its own rules for dashes, links, and symbols. The difference is normally a few words. If you have to stay under a limit, use the count from the place where you hand in the text.",
    },
    {
      question: "Is there a limit on how much I can paste?",
      answer: "No fixed limit. A whole book works, though typing in it may feel slow on an older computer.",
    },
  ],
  related: ["case-converter", "invisible-character-detector", "markdown-to-slack"],
};

export const metadata = toolMetadata(content);

export default function Page() {
  return (
    <ToolPage content={content}>
      <WordTool />
    </ToolPage>
  );
}
