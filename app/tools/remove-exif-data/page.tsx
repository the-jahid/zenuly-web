import { toolMetadata, ToolPage, type ToolContent } from "../tool-page";
import { ExifTool } from "./tool";

const content: ToolContent = {
  id: "remove-exif-data",
  title: "Remove EXIF Data and GPS From Photos, No Upload",
  description:
    "See the location and camera details hidden in your photos, then remove them. No upload and no loss of quality. Works with JPEG, PNG, and WebP.",
  intro:
    "Photos can carry the exact place and time they were taken. See what yours reveal, then download copies without it.",
  category: "MultimediaApplication",
  privacy: "Runs in your browser. Your photos are never uploaded.",
  steps: [
    "Choose one or more photos, or drop them on the page.",
    "See what was found, such as the location, the date, and the camera.",
    "Download the clean copies. Your original files are not changed.",
  ],
  sections: [
    {
      heading: "What is removed and what stays",
      body: (
        <div className="scroll">
          <table>
            <thead>
              <tr>
                <th scope="col">Removed</th>
                <th scope="col">Kept</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td>GPS location</td>
                <td>The image itself, pixel for pixel</td>
              </tr>
              <tr>
                <td>Date, camera, lens, and serial number</td>
                <td>Rotation, so the photo opens the right way up</td>
              </tr>
              <tr>
                <td>Author, captions, and editing history (XMP and IPTC)</td>
                <td>Color profile, so the colors stay the same</td>
              </tr>
              <tr>
                <td>Embedded previews and extra images</td>
                <td>Transparency and animation</td>
              </tr>
              <tr>
                <td>Content Credentials</td>
                <td>The file format</td>
              </tr>
            </tbody>
          </table>
        </div>
      ),
    },
    {
      heading: "No loss of quality",
      body: (
        <p>
          Many EXIF removers open the photo and save it again. That compresses a JPEG a second time, and it can turn the
          photo on its side or shift its colors. This tool cuts the metadata out of the file and copies the rest byte for
          byte, so the picture stays exactly as it was. One exception: some phones store extra data for HDR screens in a
          second image. It is removed too, so those photos look like standard ones.
        </p>
      ),
    },
    {
      heading: "When it is worth doing",
      body: (
        <ul>
          <li>You sell something online and took the photos at home.</li>
          <li>You send photos as email attachments or files, which usually arrive with everything still inside.</li>
          <li>You publish photos on your own website. Many site builders keep the metadata.</li>
          <li>You share pictures of children, or of a place you want to keep private.</li>
        </ul>
      ),
    },
  ],
  faqs: [
    {
      question: "Do social networks remove EXIF data for me?",
      answer:
        "The large ones generally strip it from the version other people see, but the company still receives the original. Smaller sites, forums, and file-sharing links often leave it in. Cleaning the photo first covers every case.",
    },
    {
      question: "Can I use HEIC photos from an iPhone?",
      answer:
        "Not yet. Export the photo as a JPEG first. You can also set the iPhone to take JPEGs: in Settings, open Camera, then Formats, and choose Most Compatible.",
    },
    {
      question: "Is a photo anonymous after this?",
      answer:
        "The hidden data is gone, but the picture can still give you away. Look for street signs, house numbers, faces, and reflections, and check that the file name does not contain a date or a name.",
    },
  ],
  related: ["image-resizer", "srt-time-shift", "youtube-chapters-checker"],
};

export const metadata = toolMetadata(content);

export default function Page() {
  return (
    <ToolPage content={content}>
      <ExifTool />
    </ToolPage>
  );
}
