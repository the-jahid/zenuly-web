import { ImageResponse } from "next/og";
import { posts } from "../../content";
import { toolPages } from "../../tools/catalog";

/** Share images, one for each page. Point openGraph.images at /og/<slug>. */
const cards: Record<string, { title: string; text: string }> = {
  home: { title: "Free online tools & tech guides", text: "Practical guides and browser tools for people who make things." },
  tools: { title: "Free online tools", text: "For code, design, and video. No sign-up needed." },
  ...Object.fromEntries(toolPages.map((tool) => [tool.id, { title: tool.name, text: tool.summary }])),
  ...Object.fromEntries(posts.map((post) => [post.slug, { title: post.title, text: post.summary }])),
};

export function generateStaticParams() {
  return Object.keys(cards).map((slug) => ({ slug }));
}

export async function GET(_request: Request, { params }: RouteContext<"/og/[slug]">) {
  const { slug } = await params;
  const card = Object.hasOwn(cards, slug) ? cards[slug] : undefined;
  if (!card) return new Response("Not found", { status: 404 });
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: "white",
          color: "#0b0b0e",
          borderBottom: "24px solid #8950fa",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: 18, fontSize: 44, fontWeight: 700 }}>
          <svg width="56" height="53" viewBox="0 0 72 68" fill="#8950fa">
            <path d="M15 5Q16 4 18 4H65Q68 4 66 6.5L56 18Q55 19 53 19H6Q3 19 5 16.5Z" />
            <path d="M35 23H55L37 44Q36 45 34 45H15L33 24Q34 23 35 23Z" />
            <path d="M16 50Q17 49 19 49H66Q69 49 67 51.5L57 63Q56 64 54 64H7Q4 64 6 61.5Z" />
          </svg>
          Zenuly
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ fontSize: 84, fontWeight: 700, letterSpacing: "-0.04em", lineHeight: 1.05 }}>{card.title}</div>
          <div style={{ fontSize: 36, color: "#5d5d68", lineHeight: 1.35 }}>{card.text}</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}
