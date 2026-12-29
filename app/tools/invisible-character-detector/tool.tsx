"use client";

import { useState } from "react";
import { Copy } from "../../copy";
import { Check, TextArea } from "../ui";
import { inspect } from "./logic";

const sample = "This line hides a zero\u200b-width space and a no\u00a0break space.\nEmoji such as 👩‍💻 keep their joiners.";
const PREVIEW_PARTS = 2000;

export function InvisibleTool() {
  const [text, setText] = useState(sample);
  const [straighten, setStraighten] = useState(false);
  const { clean, parts, findings, total, kept } = inspect(text, { straighten });
  const removable = total - kept;

  return (
    <>
      <TextArea code={false} label="Paste your text" value={text} onChange={setText} placeholder="Paste text or code here…" />
      {text && (
        <p className={`verdict ${removable ? "warn" : "ok"}`} aria-live="polite">
          {removable
            ? `Found ${removable} hidden ${removable === 1 ? "character" : "characters"} to clean up.`
            : "No unwanted hidden characters."}
          {kept > 0 && ` ${kept} more ${kept === 1 ? "is" : "are"} part of an emoji or a word, so ${kept === 1 ? "it stays" : "they stay"}.`}
        </p>
      )}
      <Check
        label="Also turn curly quotes, long dashes, and … into plain keyboard characters"
        checked={straighten}
        onChange={setStraighten}
      />
      <div className="actions">
        <Copy text={clean} label="Copy clean text" />
        <button type="button" className="action ghost" disabled={clean === text} onClick={() => setText(clean)}>
          Clean the text above
        </button>
        <button type="button" className="action ghost" onClick={() => setText("")}>
          Clear
        </button>
      </div>
      {total > 0 && (
        <>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th scope="col">Character</th>
                  <th scope="col">Code</th>
                  <th scope="col">Count</th>
                  <th scope="col">First seen</th>
                </tr>
              </thead>
              <tbody>
                {findings.map((item) => (
                  <tr key={item.code}>
                    <td>{item.name}</td>
                    <td>
                      <code>{item.code}</code>
                    </td>
                    <td>
                      {item.count}
                      {item.kept > 0 && ` (${item.kept} kept)`}
                    </td>
                    <td>
                      Line {item.line}, column {item.column}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="reveal-text" role="group" aria-label="Your text with hidden characters marked">
            {parts.slice(0, PREVIEW_PARTS).map((part, index) =>
              part.hidden && !part.hidden.kept ? (
                <mark key={index} title={part.hidden.name}>
                  {part.hidden.code}
                </mark>
              ) : (
                part.text
              ),
            )}
            {parts.length > PREVIEW_PARTS && " …"}
          </div>
        </>
      )}
    </>
  );
}
