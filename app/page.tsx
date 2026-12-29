import type { Metadata } from "next";
import Image from "next/image";
import { ArrowDown, CodeXml, Lightbulb, PenTool, UsersRound } from "lucide-react";
import { Mark } from "./brand";
import { JsonLd } from "./json-ld";
import { siteUrl } from "./seo";
import { Site } from "./site";
import { toolPages } from "./tools/catalog";

export const metadata: Metadata = {
  alternates: { canonical: "/" },
  openGraph: { siteName: "Zenuly", type: "website", url: "/", images: "/og/home" },
};

const portraits = [
  "1527980965255-d3b416303d12",
  "1508214751196-bcfd4ca60f91",
  "1531384441138-2736e62e0919",
  "1531123897727-8f129e1688ce",
  "1522075469751-3a6694fb2f61",
  "1507003211169-0a1dd7228f2d",
  "1520813792240-56fc4a3765a7",
  "1534528741775-53994a69daeb",
];

function Portrait({ index }: { index: number }) {
  return (
    <Image
      src={`/photos/${portraits[index]}.jpg`}
      alt=""
      width={360}
      height={420}
      unoptimized
      loading={index < 2 ? "eager" : "lazy"}
    />
  );
}

function Network() {
  return (
    <div className="network" aria-hidden="true">
      <svg className="wires" viewBox="0 0 1300 320" preserveAspectRatio="none">
        <path d="M65 160H1235M225 45H337L423 160M268 255H390L472 160M834 160L912 64H1032M877 160L962 274H1078" />
        {[
          [337, 45],
          [390, 255],
          [912, 64],
          [962, 274],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="5.5" />
        ))}
      </svg>
      <div className="tile face first">
        <Portrait index={0} />
      </div>
      <div className="tile bulb">
        <Lightbulb />
      </div>
      <div className="tile pen">
        <PenTool />
      </div>
      <div className="tile main-tile">
        <Mark />
      </div>
      <div className="tile code">
        <CodeXml />
      </div>
      <div className="tile face second">
        <Portrait index={1} />
      </div>
      <div className="tile eyes">
        <svg viewBox="0 0 64 50">
          {[17, 47].map((x) => (
            <g key={x}>
              <ellipse
                cx={x}
                cy="25"
                rx="12"
                ry="20.5"
                fill="#fff"
                stroke="currentColor"
                strokeWidth="3.5"
              />
              <g className="pupil">
                <ellipse cx={x - 5} cy="26" rx="6" ry="8" fill="currentColor" />
                <circle cx={x - 4} cy="23.5" r="2" fill="white" />
              </g>
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

function Hero() {
  return (
    <section className="hero" id="home">
      <Network />
      <h1>
        Free online tools{" "}
        <br />
        &amp; tech guides
      </h1>
      <p>
        Format JSON, resize images, and convert colors in your browser.
        <br className="desktop-break" /> Made for developers, designers, and creators.
      </p>
      <a className="cta coral" href="#tools">
        Explore free tools <ArrowDown size={19} />
      </a>
    </section>
  );
}

const questions = [
  [
    "Are the tools on Zenuly free?",
    `Yes. All ${toolPages.length} tools are free, and none of them ask you to create an account.`,
  ],
  [
    "Are my files uploaded anywhere?",
    "No. The tools run in your browser, so the text you paste and the photos you choose are processed on your own device.",
  ],
  [
    "Do I need to install anything?",
    "No. Open the tool you need in an up-to-date browser on a computer, tablet, or phone.",
  ],
  [
    "What image sizes can the resizer handle?",
    "It reads JPEG, PNG, and WebP files. The resized copy can be up to 8,192 pixels on each side and 24 megapixels in total, and it keeps the original proportions.",
  ],
  [
    "How is reading time calculated?",
    "The word counter assumes 200 words per minute and rounds up. A 1,000-word post shows “5 min read”.",
  ],
  [
    "Where are my saved tools and articles kept?",
    "In your browser’s storage on the device you are using. They won’t appear on your other devices, and clearing your site data removes them.",
  ],
];

function Faq() {
  return (
    <section id="faq" className="wrap faq reveal">
      <h2>Common questions</h2>
      <div className="questions">
        {questions.map(([question, answer]) => (
          <div key={question}>
            <h3>{question}</h3>
            <p>{answer}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

function About() {
  return (
    <section id="about" className="about">
      <div className="portraits" aria-hidden="true">
        {portraits.map((src, index) => (
          <div key={src}>
            <Portrait index={index} />
          </div>
        ))}
      </div>
      <div className="about-copy reveal">
        <span className="symbol">
          <UsersRound />
        </span>
        <h2>About Zenuly</h2>
        <p>
          Zenuly is a collection of free browser tools and short, practical guides for developers,
          designers, and creators. Check a draft, pick a palette, or resize a photo. Your files stay on your
          device.
        </p>
        <a href="#blog" className="cta purple">
          Read the blog
        </a>
      </div>
    </section>
  );
}

export default function Home() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": `${siteUrl}/#website`,
              name: "Zenuly",
              url: `${siteUrl}/`,
              inLanguage: "en",
              publisher: { "@id": `${siteUrl}/#organization` },
            },
            {
              "@type": "Organization",
              "@id": `${siteUrl}/#organization`,
              name: "Zenuly",
              url: `${siteUrl}/`,
              logo: `${siteUrl}/icon.svg`,
              description: "Free browser tools and short, practical guides for developers, designers, and creators.",
            },
          ],
        }}
      />
      <Site hero={<Hero />} faq={<Faq />} about={<About />} />
    </>
  );
}
