"use client";

import { useState } from "react";
import { Copy } from "../../copy";
import { Check, TextArea } from "../ui";
import { cases, type CaseId } from "./logic";

export function CaseTool() {
  const [text, setText] = useState("how NASA names a rocket: the story behind the letters");
  const [active, setActive] = useState<CaseId>("title");
  const [keep, setKeep] = useState(true);
  const result = cases[active].convert(text, keep);

  return (
    <>
      <div className="actions presets">
        {(Object.keys(cases) as CaseId[]).map((id) => (
          <button
            type="button"
            key={id}
            className="action ghost"
            aria-pressed={id === active}
            onClick={() => setActive(id)}
          >
            {cases[id].label}
          </button>
        ))}
      </div>
      <div className="io">
        <TextArea
          code={false}
          label="Your text"
          value={text}
          onChange={setText}
          placeholder="Type or paste your text here…"
        />
        <TextArea code={false} label={cases[active].label} value={result} />
      </div>
      {["sentence", "title", "words"].includes(active) && (
        <Check label="Keep words that are all capitals, such as NASA" checked={keep} onChange={setKeep} />
      )}
      <div className="actions">
        <Copy text={result} label="Copy result" />
        <button type="button" className="action ghost" disabled={!text} onClick={() => setText("")}>
          Clear
        </button>
      </div>
    </>
  );
}
