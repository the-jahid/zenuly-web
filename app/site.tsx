"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUp,
  ArrowUpRight,
  Bookmark,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Menu,
  Search,
  X,
} from "lucide-react";
import { useSaved } from "./bookmark";
import { Brand } from "./brand";
import { entries, postHref, posts } from "./content";
import { toolHref, toolPages, type ToolPageInfo, type ToolSlug } from "./tools/catalog";
import { ToolLinks } from "./tools/links";

type Panel = "search" | "saved";
type Open = (panel: Panel) => void;

const OpenPanel = createContext<Open>(() => {});

function Header() {
  const open = useContext(OpenPanel);
  const [expanded, setExpanded] = useState(false);
  const header = useRef<HTMLElement>(null);

  useEffect(() => {
    const onScroll = () => header.current?.classList.toggle("scrolled", window.scrollY > 40);
    const dismiss = (event: Event) => {
      if (!header.current?.contains(event.target as Node)) setExpanded(false);
    };
    const escape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setExpanded(false);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    document.addEventListener("keydown", escape);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
      document.removeEventListener("keydown", escape);
    };
  }, []);

  return (
    <header
      ref={header}
      onClick={(event) => {
        if (!(event.target as Element).closest(".menu")) setExpanded(false);
      }}
    >
      <Brand />
      <nav id="navigation" className={expanded ? "expanded" : ""}>
        <Link href="/#home">Home</Link>
        <Link href="/tools">Free Tools</Link>
        <Link href="/#blog">Blog</Link>
        <Link href="/#about">About</Link>
      </nav>
      <div className="nav-actions">
        <button aria-label="Search" onClick={() => open("search")}>
          <Search size={19} />
        </button>
        <button className="saved" aria-label="Saved" onClick={() => open("saved")}>
          <Bookmark size={17} />
          <span>Saved</span>
        </button>
        <button
          className="menu"
          aria-label="Menu"
          aria-expanded={expanded}
          aria-controls="navigation"
          onClick={() => setExpanded(!expanded)}
        >
          {expanded ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>
    </header>
  );
}

/** The tools shown as large cards on the homepage, with the class name of their artwork. */
const featured: Partial<Record<ToolSlug, string>> = {
  "word-counter": "words",
  "color-palette-generator": "colors",
  "json-formatter": "json",
  "image-resizer": "image",
  "case-converter": "case",
};

function ToolArt({ tool }: { tool: ToolPageInfo }) {
  const Icon = tool.icon;
  const art = featured[tool.id];
  return (
    <div className={`art ${art}`} aria-hidden="true">
      {art === "words" && (
        <div className="sheet">
          <span>Words</span>
          <strong>1,248</strong>
          <i />
          <i />
          <i />
        </div>
      )}
      {art === "colors" && (
        <div className="swatches">
          <i />
          <i />
          <i />
          <i />
          <i />
        </div>
      )}
      {art === "json" && (
        <div className="sheet">
          <code>{'{\n  "name": "Zenuly",\n  "free": true\n}'}</code>
        </div>
      )}
      {art === "image" && (
        <div className="image-preview">
          <span>1280 × 720</span>
        </div>
      )}
      {art === "case" && (
        <div className="letters">
          <b>Aa</b>
          <b>AB</b>
          <b>ab</b>
        </div>
      )}
      <span className="mini">
        <Icon />
      </span>
    </div>
  );
}

function Tools() {
  return (
    <section id="tools" className="wrap">
      <div className="section-heading reveal">
        <h2>Tools for text, images, and code</h2>
        <p>Pick a tool and get to work. No sign-up needed.</p>
      </div>
      <div className="tool-grid">
        {toolPages.filter((tool) => tool.id in featured).map((tool) => (
          <Link key={tool.id} className="tool-card reveal" href={toolHref(tool.id)}>
            <ToolArt tool={tool} />
            <h3>
              {tool.name}
              <ArrowUpRight />
            </h3>
            <p>{tool.summary}</p>
          </Link>
        ))}
      </div>
      <div className="more-tools reveal">
        <h3>More tools for code, design, and video</h3>
        <ToolLinks tools={toolPages.filter((tool) => !(tool.id in featured))} />
      </div>
    </section>
  );
}

function Blog() {
  const [current, setCurrent] = useState(0);
  const shift = (delta: number) => setCurrent((current + delta + posts.length) % posts.length);
  return (
    <section id="blog" className="wrap blog reveal">
      <div className="section-heading">
        <span className="symbol">
          <BookOpen />
        </span>
        <h2>From the blog</h2>
      </div>
      <div className="articles" aria-live="polite">
        {posts.map((post, i) => {
          const position = (i - current + posts.length) % posts.length;
          return (
            <Link key={post.id} className={`article-card pos-${position}`} href={postHref(post)}>
              <div className={`cover ${post.id}`} />
              <span>{post.category}</span>
              <h3>{post.name}</h3>
              <p>{post.summary}</p>
            </Link>
          );
        })}
      </div>
      <div className="controls">
        <button className="circle" aria-label="Previous article" onClick={() => shift(-1)}>
          <ChevronLeft />
        </button>
        <button className="circle" aria-label="Next article" onClick={() => shift(1)}>
          <ChevronRight />
        </button>
      </div>
    </section>
  );
}

function Library({
  panel,
  open,
  close,
  saved,
}: {
  panel: Panel;
  open: Open;
  close: () => void;
  saved: string[];
}) {
  const [query, setQuery] = useState("");
  const results = entries.filter((item) =>
    panel === "saved"
      ? saved.includes(item.id)
      : [item.name, item.summary, "category" in item ? "blog " + item.category : "free tools"]
          .join(" ")
          .toLowerCase()
          .includes(query.toLowerCase().trim()),
  );
  return (
    <>
      <h2 id="panel-title">{panel === "search" ? "Search" : "Saved"}</h2>
      {panel === "search" && (
        <input
          type="search"
          aria-label="Search tools and articles"
          placeholder="Search tools and articles…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      )}
      {results.map((entry) => {
        const Icon = "icon" in entry ? entry.icon : BookOpen;
        const href = "group" in entry ? toolHref(entry.id) : postHref(entry);
        return (
          <Link className="result" key={entry.id} href={href} onClick={close}>
            <Icon />
            {entry.name}
            <ArrowRight />
          </Link>
        );
      })}
      {!results.length &&
        (panel === "saved" ? (
          <>
            <p>Open any tool or article and tap the bookmark to save it in this browser.</p>
            <button className="action" onClick={() => open("search")}>
              Browse tools and articles
            </button>
          </>
        ) : (
          <p>No matches. Try “color” or “image”.</p>
        ))}
    </>
  );
}

function Modal({ panel, open, close }: { panel: Panel; open: Open; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const { saved } = useSaved();
  useEffect(() => {
    const dialog = ref.current!;
    dialog.showModal();
    return () => dialog.close();
  }, []);
  useEffect(() => {
    const dialog = ref.current!;
    dialog.scrollTop = 0;
    (dialog.querySelector<HTMLInputElement>("input[type=search]") ?? dialog).focus();
  }, [panel]);

  return (
    <dialog
      ref={ref}
      aria-labelledby="panel-title"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className="panel">
        <div className="panel-actions">
          <button className="circle" aria-label="Close" onClick={close}>
            <X />
          </button>
        </div>
        <Library panel={panel} saved={saved} open={open} close={close} />
      </div>
    </dialog>
  );
}

function Footer() {
  return (
    <footer className="wrap">
      <div className="footer-links">
        <Brand />
        <Link href="/tools">Free Tools</Link>
        <Link href="/#blog">Blog</Link>
        <Link href="/#about">About</Link>
        <a href="#top" className="circle" aria-label="Back to top">
          <ArrowUp />
        </a>
      </div>
      <div className="wordmark" aria-hidden="true">
        Zenuly
      </div>
    </footer>
  );
}

/** Header, footer, search, and saved items. Wraps every page. */
export function Shell({ children }: { children: ReactNode }) {
  const [panel, setPanel] = useState<Panel | null>(null);
  return (
    <OpenPanel value={setPanel}>
      <Header />
      <main>
        {children}
        <Footer />
      </main>
      {panel && <Modal panel={panel} open={setPanel} close={() => setPanel(null)} />}
    </OpenPanel>
  );
}

export function Site({ hero, faq, about }: { hero: ReactNode; faq: ReactNode; about: ReactNode }) {
  return (
    <Shell>
      {hero}
      <Tools />
      <Blog />
      {faq}
      {about}
    </Shell>
  );
}
