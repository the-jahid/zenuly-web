"use client";

import { useRef, useState } from "react";
import { Copy } from "../../copy";
import { Notes, saveFile, Select, TextArea } from "../ui";
import { findError, findRisks, locate, reformat } from "./logic";

const sample = '{"id":12345678901234567890,"name":"Zenuly","tags":["free","tools"],"settings":{"theme":"light","beta":false}}';

const styles = [
  ["  ", "2 spaces"],
  ["    ", "4 spaces"],
  ["\t", "Tabs"],
  ["", "Minified (one line)"],
] as const;

const size = (text: string) => {
  const bytes = new TextEncoder().encode(text).length;
  return bytes < 1000 ? `${bytes} bytes` : `${(bytes / 1000).toFixed(1)} KB`;
};

export function JsonTool() {
  const [text, setText] = useState(sample);
  const [indent, setIndent] = useState<(typeof styles)[number][0]>("  ");
  const input = useRef<HTMLTextAreaElement>(null);
  const error = findError(text);
  const place = error && text.trim() ? locate(text, error.index) : null;
  const result = error ? "" : reformat(text, indent);

  function showMistake() {
    if (!error || !input.current) return;
    input.current.focus();
    input.current.setSelectionRange(error.index, error.index + 1);
  }

  return (
    <>
      <div className="options">
        <Select label="Output" value={indent} onChange={setIndent} options={styles} />
      </div>
      <div className="io">
        <TextArea ref={input} label="Your JSON" value={text} onChange={setText} placeholder='{"paste": "your JSON here"}' />
        <TextArea label="Result" value={result} />
      </div>
      <div aria-live="polite">
        {error && place ? (
          <div className="mistake">
            <p>
              <b>
                Line {place.line}, column {place.column}.
              </b>{" "}
              {error.message}
            </p>
            <pre aria-hidden="true">
              <code>{`${place.excerpt}\n${" ".repeat(place.pointer)}^`}</code>
            </pre>
            <button type="button" className="action ghost" onClick={showMistake}>
              Show it in my JSON
            </button>
          </div>
        ) : (
          !error && (
            <p className="verdict ok">
              Valid JSON. {size(text)} before, {size(result)} after.
            </p>
          )
        )}
        {!error && <Notes items={findRisks(text)} />}
      </div>
      <div className="actions">
        <Copy text={result} label="Copy result" />
        <button type="button" className="action ghost" disabled={!result} onClick={() => saveFile(result, "formatted.json", "application/json")}>
          Download
        </button>
        <button type="button" className="action ghost" disabled={!text} onClick={() => setText("")}>
          Clear
        </button>
      </div>
    </>
  );
}
