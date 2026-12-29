import type { Metadata } from "next";
import { JsonLd } from "../json-ld";
import { siteUrl } from "../seo";
import { groups, toolHref, toolPages } from "./catalog";
import { ToolLinks } from "./links";

const title = "Free Online Tools for Code, Design & Video";
const description =
  `${toolPages.length} free browser tools for developers, designers, and creators: JSON, images, word counts, colors, CSS, SQL lists, subtitles, and more. No sign-up.`;

export const metadata: Metadata = {
  title,
  description,
  alternates: { canonical: "/tools" },
  openGraph: { siteName: "Zenuly", type: "website", title, description, url: "/tools", images: "/og/tools" },
};

export default function ToolsPage() {
  return (
    <div className="tool-page hub">
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "CollectionPage",
          name: title,
          description,
          url: `${siteUrl}/tools`,
          mainEntity: {
            "@type": "ItemList",
            itemListElement: toolPages.map((tool, index) => ({
              "@type": "ListItem",
              position: index + 1,
              name: tool.name,
              url: siteUrl + toolHref(tool.id),
            })),
          },
        }}
      />
      <div className="tool-top">
        <h1>Free online tools</h1>
        <p className="intro">
          Small tools for jobs that come up every week. They run in your browser, so your files and text stay on
          your device, and there is no account to create.
        </p>
        {groups.map((group) => (
          <section key={group.id}>
            <h2>{group.name}</h2>
            <ToolLinks tools={toolPages.filter((tool) => tool.group === group.id)} />
          </section>
        ))}
      </div>
    </div>
  );
}
