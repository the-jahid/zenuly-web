"use client";

import { useState } from "react";
import { Copy } from "../../copy";
import { Field, NumberField, saveFile, Select, TextArea } from "../ui";
import { decode, formatMs, parseClock, parseSubtitles, retime, serialize, syncPoints, type Format } from "./logic";

const sample =
  "1\n00:00:04,200 --> 00:00:06,900\nWelcome back to the channel.\n\n2\n00:00:07,100 --> 00:00:10,400\nToday we are fixing late subtitles.\n\n3\n00:09:58,000 --> 00:10:01,500\nThanks for watching.\n";

export function SrtTool() {
  const [text, setText] = useState(sample);
  const [name, setName] = useState("subtitles");
  const [mode, setMode] = useState<"shift" | "sync">("shift");
  const [seconds, setSeconds] = useState("-1.5");
  const [first, setFirst] = useState("");
  const [last, setLast] = useState("");
  const [output, setOutput] = useState<Format>("srt");
  const [error, setError] = useState("");

  const { cues, format, skipped } = parseSubtitles(text);
  const firstCue = cues[0];
  const lastCue = cues[cues.length - 1];
  const points: [string, number | null, number | undefined][] = [
    [first, parseClock(first), firstCue?.start],
    [last, parseClock(last), lastCue?.start],
  ];
  const times = points.map(([input, parsed, original]) => (input.trim() ? parsed : (original ?? null)));
  const badTime = mode === "sync" && times.includes(null) && cues.length > 0;
  const sync =
    mode === "sync" && cues.length > 1 && !badTime
      ? syncPoints([firstCue.start, times[0]!], [lastCue.start, times[1]!])
      : null;
  const change = mode === "shift" ? { scale: 1, offset: Math.round(+seconds * 1000) || 0 } : sync;
  const moved = change ? retime(cues, change.scale, change.offset) : [];
  const dropped = change ? cues.length - moved.length : 0;
  const result = serialize(moved, format, output);

  async function load(file?: File) {
    if (!file) return;
    if (file.size > 5_000_000) return setError("That file is over 5 MB, which is too big for a subtitle file.");
    setError("");
    setText(decode(await file.arrayBuffer()));
    setName(file.name.replace(/\.[^.]+$/, ""));
    setFirst("");
    setLast("");
  }

  return (
    <>
      <Field label="Open an SRT or VTT file">
        <input
          type="file"
          accept=".srt,.vtt,text/vtt"
          onChange={(e) => {
            void load(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
      </Field>
      {error && <p role="alert">{error}</p>}
      <div className="options">
        <Select
          label="What is wrong?"
          value={mode}
          onChange={setMode}
          options={[
            ["shift", "Always early or late by the same amount"],
            ["sync", "Drifts further out of sync over time"],
          ]}
        />
        {mode === "shift" ? (
          <NumberField label="Move by seconds (minus = earlier)" step="any" value={seconds} onChange={setSeconds} />
        ) : (
          <>
            <Field label="First line is spoken at">
              <input
                value={first}
                placeholder={firstCue && formatMs(firstCue.start)}
                onChange={(e) => setFirst(e.target.value)}
              />
            </Field>
            <Field label="Last line is spoken at">
              <input
                value={last}
                placeholder={lastCue && formatMs(lastCue.start)}
                onChange={(e) => setLast(e.target.value)}
              />
            </Field>
          </>
        )}
        <Select
          label="Save as"
          value={output}
          onChange={setOutput}
          options={[
            ["srt", "SRT"],
            ["vtt", "WebVTT (.vtt)"],
          ]}
        />
      </div>
      {mode === "sync" && firstCue && (
        <p>
          First line: “{firstCue.text.join(" ")}”. Last line: “{lastCue.text.join(" ")}”.
        </p>
      )}
      {badTime && <p role="alert">Write times like 1:02.5 or 00:01:02,500.</p>}
      {mode === "sync" && !badTime && !sync && cues.length > 0 && (
        <p role="alert">The last line has to be spoken after the first one, and the file needs at least two lines.</p>
      )}
      <div className="io">
        <TextArea label="Subtitles" value={text} onChange={setText} />
        <TextArea label="Corrected subtitles" value={result} />
      </div>
      <p aria-live="polite">
        {cues.length} {cues.length === 1 ? "line" : "lines"} of subtitles found.
        {dropped > 0 && ` ${dropped} would end before the video starts, so ${dropped === 1 ? "it was" : "they were"} removed.`}
        {skipped > 0 && ` ${skipped} ${skipped === 1 ? "row of text has" : "rows of text have"} no timing and ${skipped === 1 ? "was" : "were"} skipped.`}
      </p>
      <div className="actions">
        <button type="button" className="action" disabled={!result} onClick={() => saveFile(result, `${name}.${output}`)}>
          Download .{output}
        </button>
        <Copy text={result} />
        <button type="button" className="action ghost" onClick={() => setText("")}>
          Clear
        </button>
      </div>
    </>
  );
}
