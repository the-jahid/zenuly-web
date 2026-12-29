import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, ChevronRight } from "lucide-react";
import { postHref, posts } from "../../content";
import { JsonLd } from "../../json-ld";
import { siteUrl } from "../../seo";
import { toolHref, toolPages } from "../../tools/catalog";
import { ToolLinks } from "../../tools/links";
import { guides } from "../guides";

// Finish the page before responding, so an unknown address gets a real 404 status and not a 200.
export const ensureStatic = "navigation";
export const instant = false;

export function generateStaticParams() {
  return posts.map(({ slug }) => ({ slug }));
}

async function findPost(params: PageProps<"/blog/[slug]">["params"]) {
  const { slug } = await params;
  return posts.find((post) => post.slug === slug) ?? notFound();
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const post = await findPost(params);
  const { title, description } = post;
  const url = postHref(post);
  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      siteName: "Zenuly",
      type: "article",
      title,
      description,
      url,
      modifiedTime: post.updated,
      images: `/og/${post.slug}`,
    },
  };
}

export default async function PostPage({ params }: PageProps<"/blog/[slug]">) {
  const post = await findPost(params);
  const url = siteUrl + postHref(post);
  const zenuly = { "@type": "Organization", "@id": `${siteUrl}/#organization`, name: "Zenuly", url: siteUrl };
  const related: readonly string[] = post.related;
  const { answer, sections } = guides[post.id];
  const tool = toolPages.find(({ id }) => id === post.tool)!;
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "BlogPosting",
              headline: post.name,
              description: post.description,
              image: `${siteUrl}/photos/${post.id}.jpg`,
              dateModified: post.updated,
              mainEntityOfPage: url,
              author: zenuly,
              publisher: zenuly,
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Home", item: siteUrl },
                { "@type": "ListItem", position: 2, name: post.name, item: url },
              ],
            },
          ],
        }}
      />
      <article className="tool-page post">
        <div className="tool-top">
          <nav className="crumbs" aria-label="Breadcrumb">
            <Link href="/">Home</Link>
            <ChevronRight aria-hidden="true" />
            <Link href="/#blog">Blog</Link>
            <ChevronRight aria-hidden="true" />
            <span aria-current="page">{post.name}</span>
          </nav>
          <h1>{post.name}</h1>
          <p className="intro">{post.summary}</p>
          <p className="byline">
            {post.category} · Updated{" "}
            <time dateTime={post.updated}>
              {new Date(post.updated).toLocaleDateString("en-US", { dateStyle: "long", timeZone: "UTC" })}
            </time>
          </p>
          <Image
            className="post-cover"
            src={`/photos/${post.id}.jpg`}
            alt={post.alt}
            width={800}
            height={480}
            sizes="(max-width: 800px) 92vw, 720px"
            loading="eager"
            fetchPriority="high"
          />
        </div>
        <div className="prose">
          <p className="answer">
            <strong>The short answer</strong>
            {answer}
          </p>
          {sections.map(({ heading, body }) => (
            <section key={heading}>
              <h2>{heading}</h2>
              {body}
            </section>
          ))}
          <Link className="action" href={toolHref(tool.id)}>
            Open the {tool.name} <ArrowRight aria-hidden="true" />
          </Link>
        </div>
        <aside className="related">
          <h2>Tools that help with this</h2>
          <ToolLinks tools={toolPages.filter((tool) => related.includes(tool.id))} />
          <Link className="all" href="/tools">
            See all free tools
          </Link>
        </aside>
      </article>
    </>
  );
}
