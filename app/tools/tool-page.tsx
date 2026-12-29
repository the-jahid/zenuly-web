import type { Metadata } from "next";
import type { ReactNode } from "react";
import Link from "next/link";
import { ChevronRight, ShieldCheck } from "lucide-react";
import { BookmarkButton } from "../bookmark";
import { JsonLd } from "../json-ld";
import { siteUrl } from "../seo";
import { toolHref, toolPages, type ToolSlug } from "./catalog";
import { ToolLinks } from "./links";

export type ToolContent = {
  id: ToolSlug;
  /** Browser title and search result title. " | Zenuly" is added to it. */
  title: string;
  description: string;
  /** One or two sentences under the heading that say what the tool does. */
  intro: string;
  category: "DeveloperApplication" | "DesignApplication" | "MultimediaApplication" | "UtilitiesApplication";
  privacy?: string;
  steps: string[];
  sections: { heading: string; body: ReactNode }[];
  faqs: { question: string; answer: ReactNode }[];
  related: ToolSlug[];
};

const find = (id: ToolSlug) => toolPages.find((tool) => tool.id === id)!;

export function toolMetadata({ id, title, description }: ToolContent): Metadata {
  return {
    title,
    description,
    alternates: { canonical: toolHref(id) },
    openGraph: {
      siteName: "Zenuly",
      type: "website",
      title,
      description,
      url: toolHref(id),
      images: `/og/${id}`,
    },
  };
}

export function ToolPage({ content, children }: { content: ToolContent; children: ReactNode }) {
  const { id, name, group } = find(content.id);
  const Icon = find(content.id).icon;
  const url = siteUrl + toolHref(id);
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebApplication",
              name,
              url,
              description: content.description,
              applicationCategory: content.category,
              operatingSystem: "Any",
              browserRequirements: "Requires JavaScript",
              isAccessibleForFree: true,
              offers: { "@type": "Offer", price: 0, priceCurrency: "USD" },
              publisher: { "@type": "Organization", name: "Zenuly", url: siteUrl },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
                { "@type": "ListItem", position: 2, name: "Free tools", item: `${siteUrl}/tools` },
                { "@type": "ListItem", position: 3, name, item: url },
              ],
            },
          ],
        }}
      />
      <article className="tool-page">
        <div className="tool-top">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight aria-hidden="true" />
            <Link href="/tools">Free tools</Link>
            <ChevronRight aria-hidden="true" />
            <span aria-current="page">{name}</span>
          </nav>
          <span className={`badge large ${group}`}>
            <Icon aria-hidden="true" />
          </span>
          <h1>{name}</h1>
          <p className="intro">{content.intro}</p>
          <div className="tool-box">{children}</div>
          <div className="tool-foot">
            <span>
              <ShieldCheck size={18} aria-hidden="true" />
              {content.privacy ?? "Runs in your browser. What you paste is never sent to us."}
            </span>
            <BookmarkButton id={id} />
          </div>
        </div>
        <div className="prose">
          <h2>How to use it</h2>
          <ol>
            {content.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
          {content.sections.map(({ heading, body }) => (
            <section key={heading}>
              <h2>{heading}</h2>
              {body}
            </section>
          ))}
          <h2>Common questions</h2>
          {content.faqs.map(({ question, answer }) => (
            <section key={question}>
              <h3>{question}</h3>
              <p>{answer}</p>
            </section>
          ))}
        </div>
        <aside className="related">
          <h2>Related tools</h2>
          <ToolLinks tools={content.related.map(find)} />
          <Link className="all" href="/tools">
            See all free tools
          </Link>
        </aside>
      </article>
    </>
  );
}
