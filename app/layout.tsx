import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/dm-sans";
import "./globals.css";
import { siteUrl } from "./seo";

const homeTitle = "Zenuly: Free Online Tools & Tech Guides for Web Creators";
const homeDescription =
  "Free tools that run in your browser: format JSON, resize images, convert HEX to OKLCH, shift subtitles. No sign-up, and your files stay on your device.";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: { default: homeTitle, template: "%s | Zenuly" },
  description: homeDescription,
  openGraph: { siteName: "Zenuly", type: "website" },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>{children}</body>
    </html>
  );
}
