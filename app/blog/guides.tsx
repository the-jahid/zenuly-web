import type { ReactNode } from "react";
import Image from "next/image";
import Link from "next/link";
import type { Post } from "../content";

type Guide = {
  /** Shown first, for readers who only need the result. */
  answer: ReactNode;
  sections: { heading: string; body: ReactNode }[];
};

function Table({ head, rows }: { head: string[]; rows: ReactNode[][] }) {
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {head.map((cell) => (
              <th key={cell} scope="col">
                {cell}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (
                <td key={j}>{cell}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Code({ children }: { children: string }) {
  return (
    <pre>
      <code>{children}</code>
    </pre>
  );
}

function Swatch({ hex }: { hex: string }) {
  return (
    <span className="swatch">
      <i style={{ background: hex }} aria-hidden="true" />
      <code>{hex}</code>
    </span>
  );
}

// Contrast values come from the palette generator, which rounds down so that 4.49 never looks like a pass.
const palette: Guide = {
  answer: (
    <>
      Use your color at full strength for the main action and nowhere else. Mix it with white for backgrounds and with
      black for links and pressed buttons. Then check the contrast of every pair you plan to use, because white text on a
      bright color often fails.
    </>
  ),
  sections: [
    {
      heading: "Start with one action",
      body: (
        <>
          <p>
            Pick the most important button on the page and give it the color first. A coral button on a white page makes
            the next step easy to spot. Every other coral element makes that button a little easier to miss, so keep the
            color off labels, icons, and headings for now.
          </p>
          <p>
            To test it, take a screenshot and blur it, or step back from the screen and squint. If you can still tell
            where to click, the color is doing its job.
          </p>
        </>
      ),
    },
    {
      heading: "Make two tints and two shades",
      body: (
        <>
          <p>
            A tint is your color mixed with white, and a shade is your color mixed with black. Two of each are enough for
            a small site. This is what the <Link href="/tools/color-palette-generator">palette generator</Link> returns
            for the coral <code>#ff6a51</code>:
          </p>
          <Table
            head={["Step", "Color", "Mix", "Good for"]}
            rows={[
              ["100", <Swatch key="c" hex="#ffd5ce" />, "72% white", "Selected rows, message backgrounds"],
              ["300", <Swatch key="c" hex="#ffa393" />, "38% white", "Decorative lines, illustrations"],
              ["500", <Swatch key="c" hex="#ff6a51" />, "Your color", "The main button"],
              ["700", <Swatch key="c" hex="#b84c3a" />, "28% black", "Links on white, pressed buttons"],
              ["900", <Swatch key="c" hex="#702f24" />, "56% black", "Text on the palest tint"],
            ]}
          />
        </>
      ),
    },
    {
      heading: "Check the button text first",
      body: (
        <>
          <p>
            WCAG, the standard for accessible websites, asks for a{" "}
            <a href="https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html">contrast ratio</a> of at least 4.5
            to 1 for normal text and 3 to 1 for large text. Large means about 24 pixels, or 19 pixels in bold.
          </p>
          <p>
            Coral fails this test in a very common design. White text on <code>#ff6a51</code> reaches only 2.8 to
            1, which is too low even for large text. Two easy changes fix it:
          </p>
          <ul className="samples">
            <li>
              <span style={{ background: "#ff6a51", color: "#fff" }}>Start now</span>
              White on 500: 2.8, too low
            </li>
            <li>
              <span style={{ background: "#ff6a51", color: "#000" }}>Start now</span>
              Black on 500: 7.4, good
            </li>
            <li>
              <span style={{ background: "#b84c3a", color: "#fff" }}>Start now</span>
              White on 700: 5.0, good
            </li>
          </ul>
          <p>How much room you have depends on the color you start with. These are four base colors, before any mixing:</p>
          <Table
            head={["Base color", "White text", "Black text", "Use"]}
            rows={[
              [<Swatch key="c" hex="#ff6a51" />, "2.8", "7.4", "Black text"],
              [<Swatch key="c" hex="#8950fa" />, "4.5", "4.5", "Either one, just"],
              [<Swatch key="c" hex="#0f9d8a" />, "3.3", "6.2", "Black text, or white if it is large"],
              [<Swatch key="c" hex="#ffda2b" />, "1.3", "15.3", "Black text"],
            ]}
          />
        </>
      ),
    },
    {
      heading: "Check shades against each other",
      body: (
        <>
          <p>
            A shade that works on white can fail on your own tint. Coral 700 is fine for a link on a white page, at 5.0 to
            1. Put the same link in a selected row with the coral 100 background and it drops to 3.7. Use 900 there
            instead, which reaches 7.3.
          </p>
          <p>
            Borders need care too. Coral 300 on white is only 1.9 to 1. That is fine for a decorative line, but WCAG asks
            for 3 to 1 when the border is{" "}
            <a href="https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html">
              what shows people where a text field is
            </a>
            . Give form fields a darker gray, or use 700.
          </p>
          <p>
            To check any pair on a live page in Chrome, inspect the text and click the small square next to its{" "}
            <code>color</code> value. The color picker shows the contrast ratio.
          </p>
        </>
      ),
    },
    {
      heading: "Name colors by their job",
      body: (
        <>
          <p>
            Copy the palette as CSS variables, then add a second set of names that say what each color is for. Your buttons
            and links should only use the second set.
          </p>
          <Code>{`:root {
  --coral-100: #ffd5ce;
  --coral-300: #ffa393;
  --coral-500: #ff6a51;
  --coral-700: #b84c3a;
  --coral-900: #702f24;

  --action: var(--coral-500);
  --action-text: #000;
  --link: var(--coral-700);
  --selected: var(--coral-100);
  --selected-text: var(--coral-900);
}`}</Code>
          <p>
            If you change the brand color later, you edit these lines and nothing else. It also keeps people from picking a
            shade because it looks nice, since there is no name for “a bit lighter”.
          </p>
        </>
      ),
    },
    {
      heading: "Test it on a real page",
      body: (
        <>
          <p>Color swatches always look good next to each other. Real pages are harder, so try the palette on these:</p>
          <ul>
            <li>
              <strong>An error message.</strong> Coral and red are close. If your brand color looks like a warning, give
              errors an icon and clear wording as well.
            </li>
            <li>
              <strong>A selected row in a long list.</strong> The palest tint can vanish on a cheap or bright screen.
            </li>
            <li>
              <strong>A disabled button next to an active one.</strong> People should see the difference without comparing
              shades.
            </li>
            <li>
              <strong>The page in gray.</strong> In Chrome’s developer tools, open the Rendering panel and set “Emulate
              vision deficiencies” to achromatopsia. If the selected row disappears, add a checkmark or a heavier border.
            </li>
          </ul>
        </>
      ),
    },
    {
      heading: "When five colors are not enough",
      body: (
        <p>
          A larger product with charts, badges, and a dark theme needs more steps. The generator can also make 11, from 50 to
          950. Mixing with black can turn the darkest steps slightly gray. If that bothers you, open them in the{" "}
          <Link href="/tools/hex-to-oklch">HEX to OKLCH converter</Link> and raise the chroma. Before you add a second color,
          ask what job it has that none of your current shades can do.
        </p>
      ),
    },
  ],
};

// File sizes were measured in Chrome 159 on December 29, 2026, with the canvas settings the image resizer uses.
const resize: Guide = {
  answer: (
    <>
      Export blog images at twice the width of your article column. For a column of 760 pixels, that is 1520. Save photos as
      WebP at quality 85 and compare them with the original. In our test, this took one image from 1,222 KB to 123 KB.
    </>
  ),
  sections: [
    {
      heading: "Measure the space",
      body: (
        <>
          <p>You need one number: how wide an image appears in a published post.</p>
          <ol>
            <li>Open a post on a wide screen.</li>
            <li>Right-click an image and choose Inspect.</li>
            <li>
              In the panel that opens, point at the image’s address. Chrome shows the rendered size, which is the space it
              fills, and the intrinsic size, which is the size of the file.
            </li>
          </ol>
          <p>
            Double the rendered width. Many laptops and nearly all phones use two or more screen pixels for each CSS pixel,
            so an image saved at exactly 760 pixels looks slightly soft on them. The doubled size covers phones as well: a
            screen 390 pixels wide with three times the density needs 1170 pixels.
          </p>
          <p>
            Images that fill the whole browser window are the exception. Doubling 1920 gives a huge file, and 1920 to 2560
            pixels is normally enough.
          </p>
        </>
      ),
    },
    {
      heading: "See what the width does to the file size",
      body: (
        <>
          <p>
            We took a landscape of 3840 × 2400 pixels, a JPEG of 1,222 KB, and exported it at four widths with the settings
            our <Link href="/tools/image-resizer">image resizer</Link> uses:
          </p>
          <Table
            head={["Width", "JPEG, quality 85", "WebP, quality 85", "PNG"]}
            rows={[
              ["3840px", "1,124 KB", "861 KB", "11,876 KB"],
              ["1520px", "174 KB", "123 KB", "2,451 KB"],
              ["1140px", "102 KB", "72 KB", "1,426 KB"],
              ["760px", "47 KB", "33 KB", "642 KB"],
            ]}
          />
          <p>
            Going from 3840 to 1520 pixels made the JPEG 85% smaller. Keeping the full width and lowering the quality from 85
            to 60 saved only 46%, and low quality is easier to notice than a smaller width. So reduce the width first, then adjust the
            quality.
          </p>
          <p>
            Your files will come out differently. Leaves, hair, and grass take more space than a smooth sky at the same size.
          </p>
        </>
      ),
    },
    {
      heading: "Choose a format",
      body: (
        <>
          <p>
            For photos, use WebP. Current versions of all major browsers show it, and it was the smallest at every width
            above. Use JPEG for newsletters, because some email programs still cannot show WebP. Never save a photo as PNG:
            in our test it was 14 times the size of the JPEG at 1520 pixels.
          </p>
          <p>
            Screenshots are less obvious. The usual advice is PNG, so we compared the formats on a screenshot of our homepage
            at 1440 × 900 pixels:
          </p>
          <figure>
            <Image
              src="/photos/png-webp-jpeg-text-comparison.webp"
              alt="The same menu text saved four ways and enlarged. PNG, WebP at quality 85, and JPEG at quality 85 look clean. JPEG at quality 30 has gray specks around the letters."
              width={1120}
              height={752}
              unoptimized
            />
            <figcaption>
              Menu text enlarged four times. The WebP and the last JPEG are almost the same size, but only the JPEG has specks
              around the letters.
            </figcaption>
          </figure>
          <p>
            WebP kept the small text clean at 35 KB, while the PNG needed 255 KB. Try WebP first and zoom in on the smallest
            text. If it looks soft, use PNG. PNG is also a good choice for simple graphics with a few flat colors.
          </p>
          <p>
            If the image has a transparent background, choose WebP or PNG. JPEG has no transparency, and our resizer fills
            those areas with white.
          </p>
        </>
      ),
    },
    {
      heading: "Find the right quality",
      body: (
        <>
          <p>This is the same landscape at 1520 pixels:</p>
          <Table
            head={["Quality", "JPEG", "WebP"]}
            rows={[
              ["95", "349 KB", "283 KB"],
              ["85", "174 KB", "123 KB"],
              ["75", "123 KB", "79 KB"],
              ["60", "90 KB", "65 KB"],
            ]}
          />
          <p>
            Dropping from 95 to 85 cuts the JPEG in half, and the difference is hard to see. Below 75 the savings shrink. The
            numbers also mean different things in each format, so WebP at 75 will not look the same as JPEG at 75.
          </p>
          <p>
            Start at 85. View the result at actual size on a phone and a laptop, and look at the places that break first:
            smooth skies, soft shadows, hair, and text. If all of them look right, go down in steps of 5 and stop when
            something changes.
          </p>
        </>
      ),
    },
    {
      heading: "Add the image to the page",
      body: (
        <>
          <p>
            If you write the HTML yourself, offer two widths and let the browser choose. A phone with a small screen can then
            load the smaller file.
          </p>
          <Code>{`<img
  src="lake-1520.webp"
  srcset="lake-760.webp 760w, lake-1520.webp 1520w"
  sizes="(max-width: 800px) 100vw, 760px"
  width="1520"
  height="950"
  alt="Pine forest on the shore of a calm lake"
/>`}</Code>
          <ul>
            <li>
              <strong>width and height</strong> reserve the space, so the text does not jump when the image arrives.
            </li>
            <li>
              <strong>sizes</strong> tells the browser how wide the image will appear. Replace 760px with your own column.
            </li>
            <li>
              <strong>alt</strong> describes the picture for people who cannot see it, and for search engines.
            </li>
            <li>
              <strong>loading=&quot;lazy&quot;</strong> is worth adding to images further down. Leave it off the first one,
              because it delays the part of the page people see first.
            </li>
          </ul>
          <p>WordPress and many other platforms create the smaller versions for you. Upload the doubled width once.</p>
        </>
      ),
    },
    {
      heading: "Before you publish",
      body: (
        <ul>
          <li>Keep the original file. You cannot get detail back from a small export.</li>
          <li>Give the file a name that says what is in it, such as pine-forest-lake.webp.</li>
          <li>
            Remove the location. Phone photos often contain the GPS position where they were taken. Files from the resizer do
            not include it. If you publish the original, run it through the{" "}
            <Link href="/tools/remove-exif-data">EXIF data remover</Link> first.
          </li>
        </ul>
      ),
    },
  ],
};

// Error messages were collected from JSON.parse in Chrome 159 and Node.js 22.
const debug: Guide = {
  answer: (
    <>
      Go to the line and column in the error, then look just before it. The mistake is usually there. Check for a missing
      comma, an extra comma after the last item, and quotes that are not straight double quotes.
    </>
  ),
  sections: [
    {
      heading: "Look just before the position",
      body: (
        <>
          <p>This file has one mistake:</p>
          <Code>{`{
  "name": "Ana"
  "role": "editor"
}`}</Code>
          <p>Chrome and Node.js report it like this:</p>
          <Code>{`Expected ',' or '}' after property value in JSON
at position 20 (line 3 column 3)`}</Code>
          <p>
            Nothing is wrong with line 3. The comma is missing at the end of line 2, but a parser reads from left to right and
            only notices when it meets the next property. The position marks where it gave up. Firefox words the message a
            little differently and also gives you the line and column.
          </p>
          <p>
            The position counts characters from the start of the file, beginning at 0. Lines and columns begin at 1, as they do
            in most code editors.
          </p>
        </>
      ),
    },
    {
      heading: "What each error message means",
      body: (
        <>
          <p>These are the messages Chrome and Node.js 22 give for common mistakes:</p>
          <Table
            head={["Message", "Likely cause", "Fix"]}
            rows={[
              [
                "Expected ',' or '}' after property value",
                "A missing comma, or a comment after a value",
                "Add the comma to the line before, or delete the comment",
              ],
              [
                "Expected double-quoted property name",
                <>
                  A comma after the last property: <code>{'{"a": 1,}'}</code>
                </>,
                "Delete that comma",
              ],
              [
                "Unexpected token ']'",
                <>
                  A comma after the last item: <code>[1, 2, 3,]</code>
                </>,
                "Delete that comma",
              ],
              [
                "Expected property name or '}'",
                <>
                  Single quotes, curly quotes, or no quotes: <code>{"{'a': 1}"}</code>
                </>,
                "Use straight double quotes",
              ],
              [
                "Expected ',' or ']' after array element",
                <>
                  A list that is never closed: <code>{'{"a": [1, 2}'}</code>
                </>,
                "Add the missing bracket",
              ],
              [
                "Unexpected token 'T'",
                <>
                  Python spelling: <code>{'{"ok": True}'}</code>
                </>,
                "Write true, false, or null",
              ],
              [
                "Bad escaped character",
                <>
                  A single backslash: <code>{'"C:\\Data"'}</code>
                </>,
                <>
                  Write two: <code>{'"C:\\\\Data"'}</code>
                </>,
              ],
              [
                "Bad control character in string literal",
                "A real line break or tab inside the quotes",
                <>
                  Write <code>\n</code> or <code>\t</code>
                </>,
              ],
              [
                "Unexpected number",
                <>
                  A number that starts with zero: <code>{'{"zip": 01234}'}</code>
                </>,
                "Put it in double quotes",
              ],
              ["Unexpected end of JSON input", "An empty file or response", "Check that the data arrived"],
              [
                "Unexpected token '<'",
                "You received a web page, not JSON",
                "Check the address, and whether you are logged in",
              ],
              [
                "Unexpected non-whitespace character after JSON",
                "Two objects one after the other",
                "Put them in a list, or read the file line by line",
              ],
            ]}
          />
          <p>
            Some of these messages show a piece of the text and no position. If you need the line, paste the file into the{" "}
            <Link href="/tools/json-formatter">JSON formatter</Link>, which shows the line, the column, and what to change.
          </p>
        </>
      ),
    },
    {
      heading: "When the line looks perfect",
      body: (
        <>
          <p>
            Text copied from a chat, a PDF, or a web page can contain characters you cannot see. A non-breaking space looks like
            a normal space, but JSON only allows normal spaces, tabs, and line breaks between values. The error then points at
            a line with nothing visibly wrong.
          </p>
          <p>
            Delete the space before the reported position and type it again. If there may be more of them, the{" "}
            <Link href="/tools/invisible-character-detector">invisible character detector</Link> lists every one and its
            place.
          </p>
          <p>
            Word processors cause a similar problem. They turn <code>&quot;</code> into <code>“</code> and <code>”</code>, which
            are easy to miss in a small font.
          </p>
        </>
      ),
    },
    {
      heading: "Narrow down a long file",
      body: (
        <>
          <p>
            An error at the very end of a file often means that a bracket was never closed. In a long file, cutting it in half
            finds the place faster than reading every line:
          </p>
          <ol>
            <li>Make a copy, so you can delete parts safely.</li>
            <li>Remove half of the items from the main list and check the file again.</li>
            <li>If the error is gone, it was in the half you removed. If not, it is in the half you kept.</li>
            <li>Repeat with the half that has the error. About ten rounds are enough for 1,000 items.</li>
          </ol>
          <p>
            If the last line stops in the middle of a word, the file was cut off. Download or export it again before you spend
            time on the brackets.
          </p>
          <p>You can also check a file from the command line if you have Node.js. It prints nothing when the file is valid:</p>
          <Code>{`node -e "JSON.parse(require('fs').readFileSync('data.json', 'utf8'))"`}</Code>
        </>
      ),
    },
    {
      heading: "Valid JSON can still be wrong",
      body: (
        <>
          <p>A file that loads without an error is not always correct. Check these four things:</p>
          <ul>
            <li>
              <strong>Backslashes.</strong> <code>{'"C:\\new"'}</code> is accepted, but <code>\n</code> means a line break. You
              get “C:” and “ew” on two lines, with no error.
            </li>
            <li>
              <strong>Repeated names.</strong> <code>{'{"a": 1, "a": 2}'}</code> is accepted, and JavaScript keeps only the 2.
            </li>
            <li>
              <strong>Long numbers.</strong> JavaScript reads <code>12345678901234567890</code> as{" "}
              <code>12345678901234567000</code>. Put long IDs in double quotes.
            </li>
            <li>
              <strong>Numbers saved as text.</strong> <code>&quot;5&quot;</code> and <code>5</code> are different values. In
              JavaScript, <code>&quot;5&quot; + 1</code> gives “51”.
            </li>
          </ul>
          <p>
            Then format the file and follow the indentation. A list can sit under the wrong parent and still be valid. Compare
            the first item with the structure your program expects.
          </p>
        </>
      ),
    },
    {
      heading: "Keep it from happening again",
      body: (
        <ul>
          <li>
            Let a program write the JSON. <code>JSON.stringify</code> in JavaScript and <code>json.dumps</code> in Python add
            the quotes, commas, and backslashes correctly.
          </li>
          <li>
            Edit JSON in a code editor instead of a word processor. VS Code underlines mistakes as you type and never changes
            your quotes.
          </li>
          <li>
            Leave comments out. Some programs accept them in their own settings files, such as <code>tsconfig.json</code>, but
            standard JSON does not.
          </li>
          <li>
            If the values are settings for an app, consider an .env file and create the JSON with the{" "}
            <Link href="/tools/env-to-json">.env to JSON converter</Link>.
          </li>
        </ul>
      ),
    },
  ],
};

export const guides: Record<Post["id"], Guide> = { palette, resize, debug };
