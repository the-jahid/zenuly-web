import { toolMetadata, ToolPage, type ToolContent } from "../tool-page";
import { OklchTool } from "./tool";

const content: ToolContent = {
  id: "hex-to-oklch",
  title: "HEX to OKLCH Converter: Bulk CSS & Tailwind v4",
  description:
    "Convert HEX to OKLCH, or OKLCH to HEX. Paste one color or a whole stylesheet, keep the rest of your CSS as it is, and export a Tailwind v4 @theme block.",
  intro:
    "Paste one color or an entire stylesheet. Every hex color becomes OKLCH and the rest of your code stays the same.",
  category: "DesignApplication",
  steps: [
    "Paste a color, a list of colors, or your CSS file.",
    "Pick an output: your own text with the colors replaced, or a Tailwind v4 theme.",
    "Check the swatches, then copy the result.",
    "To go the other way, switch to OKLCH to HEX.",
  ],
  sections: [
    {
      heading: "How to read an OKLCH color",
      body: (
        <>
          <pre>
            <code>{`oklch(62.31% 0.188 259.81)
      │      │     └ hue: the angle on the color wheel, 0 to 360
      │      └ chroma: how vivid it is, 0 is gray
      └ lightness: 0% is black, 100% is white`}</code>
          </pre>
          <p>
            Lightness matches what people see. In HSL, pure yellow and pure blue both have 50% lightness, although
            yellow looks far brighter. In OKLCH, yellow is about 97% and blue about 45%. That makes it easier to
            build a row of colors that look equally light, or a darker hover state that keeps its hue.
          </p>
        </>
      ),
    },
    {
      heading: "Using the result in Tailwind v4",
      body: (
        <>
          <p>
            Tailwind v4 keeps its theme in CSS, and its default palette is written in OKLCH. Choose the @theme output
            and paste it below your import:
          </p>
          <pre>
            <code>{`@import "tailwindcss";

@theme {
  --color-brand: oklch(59.05% 0.2379 293.06);
}`}</code>
          </pre>
          <p>
            That one line gives you <code>bg-brand</code>, <code>text-brand</code>, <code>border-brand</code>, and the
            rest. If your pasted CSS already names a color, such as <code>--brand: #8950fa</code>, the name is kept.
          </p>
        </>
      ),
    },
    {
      heading: "What gets converted and what does not",
      body: (
        <ul>
          <li>Hex colors with 3, 4, 6, or 8 digits are converted. The last digits of 4 and 8 digit codes become alpha.</li>
          <li>
            Id selectors such as <code>#add</code> or <code>#face</code>, link anchors, and <code>url(#id)</code>{" "}
            references are left alone, even when they look like colors.
          </li>
          <li>
            Named colors, <code>rgb()</code>, and <code>hsl()</code> are not changed.
          </li>
        </ul>
      ),
    },
  ],
  faqs: [
    {
      question: "Will my colors look different after the conversion?",
      answer:
        "No. OKLCH is another way to write the same color. Values are rounded, but each one is checked so that it converts back to the exact hex code you started with.",
    },
    {
      question: "Why does an OKLCH color say it was clipped?",
      answer:
        "OKLCH can describe colors that are more vivid than hex codes can hold. When you convert one of those to HEX, you get a nearby color that fits. Keep the OKLCH value if you want the vivid version on screens that can show it.",
    },
    {
      question: "Which browsers support oklch()?",
      answer:
        "Chrome and Edge from version 111, Safari from 15.4, and Firefox from 113. All of them have had it since 2023. For older browsers, put a hex value on the line before as a fallback.",
    },
  ],
  related: ["color-palette-generator", "css-clamp-calculator", "image-resizer"],
};

export const metadata = toolMetadata(content);

export default function Page() {
  return (
    <ToolPage content={content}>
      <OklchTool />
    </ToolPage>
  );
}
