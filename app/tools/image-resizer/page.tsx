import Link from "next/link";
import { toolMetadata, ToolPage, type ToolContent } from "../tool-page";
import { ImageTool } from "./tool";

const content: ToolContent = {
  id: "image-resizer",
  title: "Image Resizer: JPEG, PNG, and WebP, No Upload",
  description:
    "Resize an image to an exact width or height without uploading it. Convert between JPEG, PNG, and WebP, and see the file size before you download.",
  intro:
    "Make a photo smaller for a website, an email, or a form. Set the width or height, and see the new file size before you download.",
  category: "MultimediaApplication",
  privacy: "Runs in your browser. Your image is never uploaded.",
  steps: [
    "Choose an image or drop it on the page.",
    "Enter a width or a height. The other side follows, so nothing gets stretched.",
    "Pick a format and lower the quality until the file is small enough.",
    "Check the preview and download the result.",
  ],
  sections: [
    {
      heading: "Which width to choose",
      body: (
        <>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Use</th>
                  <th scope="col">Good width</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td>Photo inside a blog post</td>
                  <td>1200 to 1600px</td>
                </tr>
                <tr>
                  <td>Image across the full page</td>
                  <td>1920 to 2560px</td>
                </tr>
                <tr>
                  <td>Preview image for shared links</td>
                  <td>1200px (1200 × 630)</td>
                </tr>
                <tr>
                  <td>YouTube thumbnail</td>
                  <td>1280px (1280 × 720)</td>
                </tr>
                <tr>
                  <td>Email</td>
                  <td>1200px, shown at 600px</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p>
            For your own site, measure the space the image fills and double it, because phones and many laptops pack two or
            more pixels into one. The guide on{" "}
            <Link href="/blog/resize-images-for-blog">sizing blog images</Link> walks through an example.
          </p>
        </>
      ),
    },
    {
      heading: "JPEG, WebP, or PNG?",
      body: (
        <ul>
          <li>
            <strong>JPEG</strong> for photos that have to open everywhere. Transparent areas turn white.
          </li>
          <li>
            <strong>WebP</strong> for photos on websites. Files are usually smaller than JPEG at a similar quality, and it
            supports transparency.
          </li>
          <li>
            <strong>PNG</strong> for screenshots, logos, and graphics with sharp edges. Photos saved as PNG get very large.
          </li>
        </ul>
      ),
    },
    {
      heading: "Making a file small enough",
      body: (
        <p>
          Reduce the width first. Half the width leaves a quarter of the pixels, which saves far more than lowering the
          quality. Then move the quality slider. Between 75 and 85, most photos look the same as before. Below 60, look for
          blocky skies and smeared text.
        </p>
      ),
    },
  ],
  faqs: [
    {
      question: "Can I make an image larger?",
      answer:
        "Yes, up to 8,192 pixels on each side and 24 megapixels in total. It will look softer, because resizing cannot add detail that is not there.",
    },
    {
      question: "Does it crop the image?",
      answer:
        "No. It keeps the whole picture and its proportions. If a site asks for an exact shape, such as a square, crop the image first in your photo app.",
    },
    {
      question: "Is the location removed from my photo?",
      answer: (
        <>
          Yes. The resized copy is a new file without the original’s GPS and camera data. To remove that data and keep the
          full size and quality, use the <Link href="/tools/remove-exif-data">EXIF data remover</Link>.
        </>
      ),
    },
  ],
  related: ["remove-exif-data", "color-palette-generator", "youtube-chapters-checker"],
};

export const metadata = toolMetadata(content);

export default function Page() {
  return (
    <ToolPage content={content}>
      <ImageTool />
    </ToolPage>
  );
}
