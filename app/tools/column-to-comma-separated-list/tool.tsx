"use client";

import { useState } from "react";
import { Copy } from "../../copy";
import { Check, NumberField, Select, TextArea } from "../ui";
import { convertList, type ListOptions } from "./logic";

const presets: Record<string, Partial<ListOptions>> = {
  "SQL IN list": { delimiter: ", ", quote: "'", wrap: "()", escape: "double" },
  "JSON array": { delimiter: ", ", quote: '"', wrap: "[]", escape: "backslash" },
  "Plain commas": { delimiter: ", ", quote: "", wrap: "" },
  "Back to a column": { split: "any", delimiter: "\n", quote: "", wrap: "", chunk: 0 },
};

export function ListTool() {
  const [text, setText] = useState("C-1001\nC-1002\nO'Brien\nC-1002\n00417");
  const [options, setOptions] = useState<ListOptions>({
    split: "lines",
    delimiter: ", ",
    quote: "'",
    wrap: "()",
    escape: "double",
    dedupe: true,
    bareNumbers: false,
    chunk: 0,
  });
  const set = (change: Partial<ListOptions>) => setOptions((current) => ({ ...current, ...change }));
  const { output, count, duplicates, lists } = convertList(text, options);

  return (
    <>
      <div className="actions presets">
        {Object.entries(presets).map(([name, preset]) => (
          <button
            type="button"
            key={name}
            className="action ghost"
            aria-pressed={Object.entries(preset).every(([key, value]) => options[key as keyof ListOptions] === value)}
            onClick={() => set({ split: "lines", ...preset })}
          >
            {name}
          </button>
        ))}
      </div>
      <div className="io">
        <TextArea label="Your column" value={text} onChange={setText} placeholder="One value per line" />
        <TextArea wrap label="Your list" value={output} />
      </div>
      <p aria-live="polite">
        {count} {count === 1 ? "value" : "values"}
        {duplicates > 0 && ` · ${duplicates} ${duplicates === 1 ? "duplicate" : "duplicates"} ${options.dedupe ? "removed" : "found"}`}
        {lists > 1 && ` · ${lists} lists`}
      </p>
      <div className="actions">
        <Copy text={output} label="Copy list" />
        <button type="button" className="action ghost" onClick={() => setText("")}>
          Clear
        </button>
      </div>
      <div className="options">
        <Select
          label="Separator"
          value={options.delimiter}
          onChange={(delimiter) => set({ delimiter })}
          options={[
            [", ", "Comma and space"],
            [",", "Comma"],
            [";", "Semicolon"],
            ["|", "Pipe"],
            ["\t", "Tab"],
            [" ", "Space"],
            [",\n", "Comma and new line"],
            ["\n", "New line"],
          ]}
        />
        <Select
          label="Quotes"
          value={options.quote}
          onChange={(quote) => set({ quote })}
          options={[
            ["", "None"],
            ["'", "Single ' '"],
            ['"', 'Double " "'],
            ["`", "Backtick ` `"],
          ]}
        />
        <Select
          label="Quotes inside a value"
          value={options.escape}
          onChange={(escape) => set({ escape })}
          options={[
            ["double", "Double them (SQL, CSV)"],
            ["backslash", "Add a backslash (code)"],
          ]}
        />
        <Select
          label="Brackets"
          value={options.wrap}
          onChange={(wrap) => set({ wrap })}
          options={[
            ["", "None"],
            ["()", "( )"],
            ["[]", "[ ]"],
            ["{}", "{ }"],
          ]}
        />
        <NumberField
          label="Values per list (0 = all)"
          min={0}
          value={String(options.chunk)}
          onChange={(value) => set({ chunk: Math.max(0, Math.floor(+value) || 0) })}
        />
      </div>
      <div className="checks">
        <Check label="Remove duplicates" checked={options.dedupe} onChange={(dedupe) => set({ dedupe })} />
        <Check
          label="Leave numbers unquoted"
          checked={options.bareNumbers}
          onChange={(bareNumbers) => set({ bareNumbers })}
        />
        <Check
          label="Also split on commas, semicolons, tabs, and pipes"
          checked={options.split === "any"}
          onChange={(any) => set({ split: any ? "any" : "lines" })}
        />
      </div>
    </>
  );
}
