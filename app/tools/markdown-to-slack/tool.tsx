"use client";

import { useState } from "react";
import { Copy } from "../../copy";
import { Select, TextArea } from "../ui";
import { toSlack, type Target } from "./logic";

const sample = `## Release 2.4

**Search** is now *much* faster. See the [changelog](https://example.com/changelog).

- [x] Ship the update
- [ ] Email customers
  - Draft is in review

| Page | Before | After |
| --- | --- | --- |
| Home | 2.1 s | 0.8 s |
| Search | 3.4 s | 0.6 s |`;

export function SlackTool() {
  const [text, setText] = useState(sample);
  const [target, setTarget] = useState<Target>("paste");
  const result = toSlack(text, target);

  return (
    <>
      <div className="options">
        <Select
          label="Where will you use it?"
          value={target}
          onChange={setTarget}
          options={[
            ["paste", "I will paste it into a Slack message"],
            ["api", "I will send it from a bot, webhook, or API"],
          ]}
        />
      </div>
      <div className="io">
        <TextArea label="Markdown" value={text} onChange={setText} placeholder="Paste Markdown here…" />
        <TextArea label="Slack mrkdwn" value={result} />
      </div>
      <div className="actions">
        <Copy text={result} label="Copy for Slack" />
        <button type="button" className="action ghost" onClick={() => setText("")}>
          Clear
        </button>
      </div>
    </>
  );
}
