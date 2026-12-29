import { toolMetadata, ToolPage, type ToolContent } from "../tool-page";
import { SrtTool } from "./tool";

const content: ToolContent = {
  id: "srt-time-shift",
  title: "SRT Time Shift: Sync Subtitles, Convert to VTT",
  description:
    "Fix subtitles that are early, late, or slowly drifting. Shift an SRT or VTT file by seconds, sync it with two points, and save it as SRT or WebVTT.",
  intro:
    "Fix subtitles that appear too early or too late, even when the gap grows during the video. Save the result as SRT or VTT.",
  category: "MultimediaApplication",
  privacy: "Runs in your browser. Your subtitle file is never uploaded.",
  steps: [
    "Open your SRT or VTT file, or paste its text.",
    "Say whether the subtitles are off by a fixed amount or drift over time.",
    "Enter the seconds to move by, or the times you hear the first and last line.",
    "Download the corrected file.",
  ],
  sections: [
    {
      heading: "Fixed delay or drift?",
      body: (
        <>
          <p>Play the video near the start and near the end, and compare the gap between the voice and the text.</p>
          <ul>
            <li>
              <strong>The gap is the same.</strong> Shift by that amount. If the text appears 1.5 seconds after the voice,
              enter -1.5 to move it earlier.
            </li>
            <li>
              <strong>The gap grows.</strong> A shift cannot fix this, because the subtitles run at a different speed from
              the video. Use the drift option and enter when you hear the first and the last line. Every line in
              between is stretched to fit.
            </li>
          </ul>
        </>
      ),
    },
    {
      heading: "Why subtitles drift",
      body: (
        <p>
          The usual cause is frame rate. Films often run at 23.976 frames per second and European TV versions at 25. The
          faster one is over about 4% sooner, so subtitles made for the other version are off by around two and a half
          minutes after an hour. Matching two points corrects this without knowing either frame rate.
        </p>
      ),
    },
    {
      heading: "SRT and VTT compared",
      body: (
        <>
          <pre>
            <code>{`SRT                                 WebVTT

1                                   WEBVTT
00:00:04,200 --> 00:00:06,900
Welcome back.                       00:00:04.200 --> 00:00:06.900
                                    Welcome back.`}</code>
          </pre>
          <p>
            VTT starts with a <code>WEBVTT</code> line and uses a period before the milliseconds. The{" "}
            <code>&lt;track&gt;</code> element in HTML needs VTT. Most video players and editors accept SRT. When you
            convert, bold, italic, and underline are kept. Font colors and speaker tags are removed, because the other
            format cannot read them.
          </p>
        </>
      ),
    },
  ],
  faqs: [
    {
      question: "Why are letters like é or ñ broken in my subtitles?",
      answer:
        "The file was probably saved in an older text format. When you open a file here, text that is not valid UTF-8 is read as Western European (Windows-1252) and saved as UTF-8, which fixes most Spanish, French, German, and Italian files.",
    },
    {
      question: "What happens to lines that move before the start of the video?",
      answer:
        "Lines that would end before zero are removed, and the tool tells you how many. A line that only starts before zero is trimmed so that it begins at 00:00:00.",
    },
    {
      question: "Can I shift only part of a file?",
      answer:
        "Not directly. Paste that part by itself, shift it, and put it back into your file. Players use the times, so the line numbers matter less, but renumber them if a program complains.",
    },
  ],
  related: ["youtube-chapters-checker", "invisible-character-detector", "remove-exif-data"],
};

export const metadata = toolMetadata(content);

export default function Page() {
  return (
    <ToolPage content={content}>
      <SrtTool />
    </ToolPage>
  );
}
