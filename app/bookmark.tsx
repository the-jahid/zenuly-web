"use client";

import { useState, useSyncExternalStore } from "react";
import { Bookmark } from "lucide-react";

const KEY = "zenuly-saved";

function read() {
  try {
    return localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function subscribe(notify: () => void) {
  window.addEventListener("storage", notify);
  window.addEventListener(KEY, notify);
  return () => {
    window.removeEventListener("storage", notify);
    window.removeEventListener(KEY, notify);
  };
}

/** Five tools had shorter ids before they got pages of their own. */
const renamed: Record<string, string> = {
  words: "word-counter",
  colors: "color-palette-generator",
  json: "json-formatter",
  image: "image-resizer",
  case: "case-converter",
};

function parse(raw: string): string[] {
  try {
    const items = JSON.parse(raw);
    return Array.isArray(items) ? items.map((id) => renamed[id] ?? id) : [];
  } catch {
    return [];
  }
}

export function useSaved() {
  const saved = parse(useSyncExternalStore(subscribe, read, () => "[]"));
  const [error, setError] = useState(false);
  function toggle(id: string) {
    const next = saved.includes(id) ? saved.filter((s) => s !== id) : [...saved, id];
    try {
      localStorage.setItem(KEY, JSON.stringify(next));
      window.dispatchEvent(new Event(KEY));
    } catch {
      setError(true);
    }
  }
  return { saved, toggle, error };
}

export function BookmarkButton({ id }: { id: string }) {
  const { saved, toggle, error } = useSaved();
  const active = saved.includes(id);
  return (
    <button type="button" className="save" aria-pressed={active} onClick={() => toggle(id)}>
      <Bookmark size={17} fill={active ? "currentColor" : "none"} />
      {error ? "Storage is unavailable" : active ? "Saved" : "Save this tool"}
    </button>
  );
}
