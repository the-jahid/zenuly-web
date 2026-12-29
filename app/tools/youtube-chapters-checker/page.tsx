import { toolMetadata, ToolPage, type ToolContent } from "../tool-page";
import { ChaptersTool } from "./tool";

const content: ToolContent = {
  id: "youtube-chapters-checker",
  title: "YouTube Chapters Checker and Timestamp Formatter",
  description:
    "Check why your YouTube chapters are not showing. Paste your timestamps to find the problem, fix the format and order, and copy a list that follows the rules.",
  intro:
    "Paste the timestamps from your video description. You see which YouTube rule they break and get a corrected list to paste back.",
  category: "MultimediaApplication",
  steps: [
    "Paste your chapter list, or the whole description. Lines without a timestamp are skipped.",
    "Read what was wrong and what was fixed for you.",
    "Add the video length if you want the last chapter checked as well.",
    "Copy the list into the description in YouTube Studio and save.",
  ],
  sections: [
    {
      heading: "The rules for YouTube chapters",
      body: (
        <>
          <p>
            YouTube turns timestamps into chapters only when the list meets all of these, according to its{" "}
            <a href="https://support.google.com/youtube/answer/9884579">help page</a>:
          </p>
          <ul>
            <li>The first timestamp is 00:00.</li>
            <li>There are at least three timestamps.</li>
            <li>They are in ascending order.</li>
            <li>Every chapter lasts 10 seconds or longer.</li>
          </ul>
          <p>One broken rule is enough to lose every chapter, which is why the cause can be hard to spot.</p>
        </>
      ),
    },
    {
      heading: "A list that works",
      body: (
        <>
          <pre>
            <code>{`00:00 Intro
01:30 What you need
04:05 Setting up
09:48 Common mistakes
1:02:15 Wrap-up`}</code>
          </pre>
          <p>
            Put one chapter on each line, with the time first and the title after it. Use hours only once the video
            passes the one-hour mark. Short titles work best, because the player cuts off long ones.
          </p>
        </>
      ),
    },
    {
      heading: "When you add an intro after editing",
      body: (
        <p>
          If you put a 12-second intro in front of a finished video, every timestamp is 12 seconds too early. Enter 12 in
          “Move chapters by seconds” to shift them all. The first chapter stays at 00:00. Use a minus number if you cut
          something from the start.
        </p>
      ),
    },
  ],
  faqs: [
    {
      question: "The list is correct, but chapters still do not show. Why?",
      answer:
        "Your channel may not have access yet. YouTube says that you may need to apply for advanced features to use chapters. Also check that you saved the description, and give YouTube a few minutes.",
    },
    {
      question: "How do I link to a specific moment in a video?",
      answer:
        "Paste your video link into the field under the list. You get one link for each chapter. They end in ?t= and the number of seconds, so ?t=90 opens the video at 01:30.",
    },
    {
      question: "Do my own timestamps replace automatic chapters?",
      answer: "Yes. YouTube says that a list you add yourself overrides the automatic one.",
    },
  ],
  related: ["srt-time-shift", "remove-exif-data", "ai-robots-txt-generator"],
};

export const metadata = toolMetadata(content);

export default function Page() {
  return (
    <ToolPage content={content}>
      <ChaptersTool />
    </ToolPage>
  );
}
