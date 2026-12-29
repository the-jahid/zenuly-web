"use client";

import { useState } from "react";
import { Copy } from "../../copy";
import { TextArea } from "../ui";
import { countText, limits, topWords } from "./logic";

const number = (value: number) => value.toLocaleString("en-US");

function duration(seconds: number) {
  if (seconds < 60) return `${seconds} sec`;
  return `${Math.floor(seconds / 60)} min${seconds % 60 ? ` ${seconds % 60} sec` : ""}`;
}

export function WordTool() {
  const [text, setText] = useState("");
  const count = countText(text);
  const words = topWords(text);
  const stats: [string, string][] = [
    ["Words", number(count.words)],
    ["Characters", number(count.characters)],
    ["Without spaces", number(count.withoutSpaces)],
    ["Sentences", number(count.sentences)],
    ["Paragraphs", number(count.paragraphs)],
    ["Reading time", `${count.readingMinutes} min read`],
    ["Speaking time", duration(count.speakingSeconds)],
  ];

  return (
    <>
      <dl className="stats">
        {stats.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <TextArea
        code={false}
        label="Your text"
        value={text}
        onChange={setText}
        placeholder="Type or paste your text here…"
      />
      <div className="actions">
        <Copy text={text} label="Copy text" />
        <button type="button" className="action ghost" disabled={!text} onClick={() => setText("")}>
          Clear
        </button>
      </div>
      <div className="io">
        <div>
          <p className="label">Does it fit?</p>
          <ul className="meters">
            {limits.map(({ name, max }) => {
              const left = max - count.characters;
              return (
                <li key={name} className={left < 0 ? "over" : undefined}>
                  <span>{name}</span>
                  <span>{left < 0 ? `${number(-left)} over` : `${number(left)} left`}</span>
                  <i style={{ width: `${Math.min(100, (count.characters / max) * 100)}%` }} />
                </li>
              );
            })}
          </ul>
        </div>
        <div>
          <p className="label">Words you use most</p>
          {words.length ? (
            <table>
              <tbody>
                {words.map(({ word, count: times, share }) => (
                  <tr key={word}>
                    <th scope="row">{word}</th>
                    <td>{times} times</td>
                    <td>{share.toFixed(1)}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p>Words that appear twice or more will show up here. Fillers such as “the” and “and” are left out.</p>
          )}
        </div>
      </div>
    </>
  );
}
