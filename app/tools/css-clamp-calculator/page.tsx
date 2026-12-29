import { toolMetadata, ToolPage, type ToolContent } from "../tool-page";
import { ClampTool } from "./tool";

const content: ToolContent = {
  id: "css-clamp-calculator",
  title: "CSS Clamp Calculator for Fluid Type and Spacing",
  description:
    "Turn two sizes and two screen widths into a CSS clamp() value. See the size at every width and check that your text still passes the WCAG zoom rule.",
  intro:
    "Enter the size you want on a small screen and on a large one. You get a clamp() line that scales smoothly between them.",
  category: "DesignApplication",
  privacy: "Runs in your browser. Nothing you enter is sent to us.",
  steps: [
    "Enter the smallest and largest size in pixels, as they appear in your design.",
    "Enter the screen widths where the scaling should start and stop.",
    "Drag the preview slider to check the sizes in between.",
    "Copy the line into your stylesheet.",
  ],
  sections: [
    {
      heading: "How the formula works",
      body: (
        <>
          <p>
            <code>clamp()</code> takes a minimum, a preferred value, and a maximum. The preferred value does the
            scaling. It is a straight line drawn through your two points, written as a fixed part plus a part that
            follows the screen width.
          </p>
          <pre>
            <code>{`slope     = (56 - 32) / (1280 - 360) = 0.026087  →  2.6087vw
intercept = 32 - 0.026087 × 360      = 22.609px  →  1.413rem

font-size: clamp(2rem, 1.413rem + 2.6087vw, 3.5rem);`}</code>
          </pre>
          <p>
            Below 360px the text stays at 32px. Above 1280px it stays at 56px. At 820px, halfway between, it is 44px.
          </p>
        </>
      ),
    },
    {
      heading: "Why the zoom check matters",
      body: (
        <>
          <p>
            WCAG 1.4.4 asks that people can enlarge text to 200%. Text sized with <code>vw</code> can break this.
            Zooming in makes the browser act like a narrower screen, so the <code>vw</code> part shrinks while the
            zoom tries to enlarge it.
          </p>
          <p>
            The calculator tests browser zoom levels up to 500% at screen widths from 320px to 3840px and tells you
            where the text cannot double. A quick rule: if the largest size is no more than 2.5 times the smallest,
            you are safe.
          </p>
        </>
      ),
    },
    {
      heading: "Good starting points",
      body: (
        <ul>
          <li>Body text: 16px to 18px. A small range is enough, because reading distance changes little.</li>
          <li>Page title: 36px to 64px.</li>
          <li>Section padding: 48px to 120px. Spacing can take a wider range than text.</li>
        </ul>
      ),
    },
  ],
  faqs: [
    {
      question: "Should I use rem or px?",
      answer:
        "Use rem for text. If someone sets a larger default font size in their browser, rem values grow with it and px values do not. For spacing, either works.",
    },
    {
      question: "Can a value get smaller on large screens?",
      answer:
        "Yes. Enter a smallest size that is bigger than the largest size. The calculator swaps the limits for you, because clamp() needs the lower one first.",
    },
    {
      question: "Do I still need media queries?",
      answer:
        "For sizes, often not. You still need them, or container queries, when the layout itself changes, for example from one column to three.",
    },
  ],
  related: ["color-palette-generator", "hex-to-oklch", "image-resizer"],
};

export const metadata = toolMetadata(content);

export default function Page() {
  return (
    <ToolPage content={content}>
      <ClampTool />
    </ToolPage>
  );
}
