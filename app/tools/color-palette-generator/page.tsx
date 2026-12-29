import Link from "next/link";
import { toolMetadata, ToolPage, type ToolContent } from "../tool-page";
import { PaletteTool } from "./tool";

const content: ToolContent = {
  id: "color-palette-generator",
  title: "Color Palette Generator: Shades From One HEX",
  description:
    "Turn one HEX color into 5 or 11 tints and shades. See which ones are readable with white or black text, and export CSS variables or a Tailwind v4 theme.",
  intro:
    "Start with one color and get a full set of lighter and darker shades. You can see which ones are safe to put text on.",
  category: "DesignApplication",
  privacy: "Runs in your browser. Nothing you enter is sent to us.",
  steps: [
    "Pick your main color or enter its HEX code.",
    "Choose 5 shades for a small site or 11 for a design system.",
    "Check the contrast columns before you put text on a shade.",
    "Name the color and copy it as CSS variables or a Tailwind theme.",
  ],
  sections: [
    {
      heading: "What each shade is for",
      body: (
        <ul>
          <li>
            <strong>50 to 200:</strong> page sections, selected rows, and the background of a message.
          </li>
          <li>
            <strong>300 and 400:</strong> borders, icons, and disabled buttons.
          </li>
          <li>
            <strong>500:</strong> your original color, for the main button.
          </li>
          <li>
            <strong>600 and 700:</strong> hover and pressed states, and links on white.
          </li>
          <li>
            <strong>800 to 950:</strong> headings and dark backgrounds.
          </li>
        </ul>
      ),
    },
    {
      heading: "How to read the contrast columns",
      body: (
        <>
          <p>
            The number compares the brightness of the text and the background. WCAG, the standard for accessible websites,
            asks for at least 4.5 for normal text and 3 for large text, which means about 24px, or 19px in bold.
          </p>
          <p>
            Mid-tones are the tricky ones. A yellow or light green button nearly always needs black text, even if white
            looks better at first glance. Check your 500 shade first, since that is where most button text goes.
          </p>
        </>
      ),
    },
    {
      heading: "How the shades are made",
      body: (
        <>
          <p>
            Lighter shades mix your color with white, and darker ones mix it with black. The hue stays close to the
            original, so the set looks like one family. Very bright colors can turn a little gray at the dark end. If that
            bothers you, convert the palette with the <Link href="/tools/hex-to-oklch">HEX to OKLCH converter</Link> and
            raise the chroma of the darkest shades.
          </p>
          <p>
            For advice on using a small palette, read{" "}
            <Link href="/blog/color-palette-from-one-color">how to build a palette from one color</Link>.
          </p>
        </>
      ),
    },
  ],
  faqs: [
    {
      question: "What is the difference between a tint and a shade?",
      answer:
        "A tint is a color mixed with white, and a shade is a color mixed with black. In everyday use, people call all of them shades.",
    },
    {
      question: "How do I use the palette in Tailwind?",
      answer:
        "Choose the Tailwind v4 export and paste it into your main CSS file, below the Tailwind import. With the name brand, you can then write bg-brand-500 or text-brand-900.",
    },
    {
      question: "Does it create matching colors, such as complementary ones?",
      answer:
        "No. It builds shades of one color, which is what most interfaces need. Add a second color for warnings or highlights and run it through the tool on its own.",
    },
  ],
  related: ["hex-to-oklch", "css-clamp-calculator", "image-resizer"],
};

export const metadata = toolMetadata(content);

export default function Page() {
  return (
    <ToolPage content={content}>
      <PaletteTool />
    </ToolPage>
  );
}
