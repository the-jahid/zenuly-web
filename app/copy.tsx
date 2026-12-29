"use client";

import { useState } from "react";

export function Copy({ text, label = "Copy" }: { text: string; label?: string }) {
  const [status, setStatus] = useState("");
  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus("Copied");
    } catch {
      setStatus("Copy unavailable");
    }
    setTimeout(() => setStatus(""), 1800);
  }
  return (
    <button type="button" className="action" disabled={!text} onClick={copy}>
      {status || label}
    </button>
  );
}
