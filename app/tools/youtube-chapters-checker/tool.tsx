"use client";

import { useState } from "react";
import { Copy } from "../../copy";
import { Check, Field, Notes, NumberField, TextArea } from "../ui";
import { findIssues, fixChapters, formatTime, parseChapters, parseTime, videoId } from "./logic";

const sample = "0:12 Welcome\n1:30 - What you need\n[4:05] Setting up\n3:20 Common mistakes\n9:48 Wrap-up";

export function ChaptersTool() {
  const [text, setText] = useState(sample);
  const [length, setLength] = useState("");
  const [shift, setShift] = useState("0");
  const [sort, setSort] = useState(true);
  const [intro, setIntro] = useState(true);
  const [url, setUrl] = useState("");

  const { chapters, ignored } = parseChapters(text);
  const total = length.trim() ? parseTime(length) : null;
  const before = findIssues(chapters, total);
  const list = fixChapters(chapters, { shift: Math.round(+shift) || 0, sort, intro });
  const after = findIssues(list, total);
  const fixed = before.filter((issue) => !after.includes(issue));
  const result = list.map(({ time, title }) => `${formatTime(time)} ${title}`.trim()).join("\n");
  const id = videoId(url);
  const links = id ? list.map(({ time, title }) => `${title}: https://youtu.be/${id}?t=${time}`).join("\n") : "";

  return (
    <>
      <div className="io">
        <TextArea
          code={false}
          label="Your chapter list or video description"
          value={text}
          onChange={setText}
          placeholder={"00:00 Intro\n01:30 Setup\n04:05 Demo"}
        />
        <TextArea code={false} label="Corrected list" value={result} />
      </div>
      {text.trim() && (
        <div aria-live="polite">
          <p className={`verdict ${after.length ? "warn" : "ok"}`}>
            {after.length ? "The corrected list still needs your attention." : "The corrected list follows YouTube’s rules."}
          </p>
          <Notes items={after} />
          {fixed.length > 0 && (
            <>
              <p className="label">Fixed for you</p>
              <Notes tone="ok" items={fixed} />
            </>
          )}
          {ignored > 0 && (
            <p>
              {ignored} {ignored === 1 ? "line has" : "lines have"} no timestamp, so {ignored === 1 ? "it was" : "they were"} left out.
            </p>
          )}
        </div>
      )}
      <div className="actions">
        <Copy text={result} label="Copy chapters" />
        <button type="button" className="action ghost" onClick={() => setText("")}>
          Clear
        </button>
      </div>
      <div className="options">
        <Field label="Video length (optional)">
          <input value={length} placeholder="12:34" onChange={(e) => setLength(e.target.value)} />
        </Field>
        <NumberField label="Move chapters by seconds" step={1} value={shift} onChange={setShift} />
        <Field label="Video link, for share links (optional)">
          <input type="url" value={url} placeholder="https://youtu.be/…" onChange={(e) => setUrl(e.target.value)} />
        </Field>
      </div>
      {length.trim() !== "" && total === null && <p role="alert">Write the video length like 12:34 or 1:02:03.</p>}
      {url.trim() !== "" && !id && <p role="alert">That does not look like a YouTube video link.</p>}
      <div className="checks">
        <Check label="Put chapters in time order" checked={sort} onChange={setSort} />
        <Check label="Start the list at 00:00" checked={intro} onChange={setIntro} />
      </div>
      {links && (
        <>
          <TextArea code={false} label="Links that open the video at each chapter" value={links} />
          <Copy text={links} label="Copy links" />
        </>
      )}
    </>
  );
}
