"use client";

import { useState } from "react";
import { Copy } from "../../copy";
import { Select, TextArea } from "../ui";
import { convertColors, tailwindTheme } from "./logic";

const samples = {
  oklch: ":root {\n  --brand: #8950fa;\n  --accent: #ff6a51;\n  --ink: #0b0b0e;\n}",
  hex: ":root {\n  --brand: oklch(59.05% 0.2379 293.06);\n  --neon: oklch(80% 0.35 145);\n}",
};

export function OklchTool() {
  const [direction, setDirection] = useState<"oklch" | "hex">("oklch");
  const [format, setFormat] = useState<"same" | "theme">("same");
  const [text, setText] = useState(samples.oklch);
  const { output, swatches } = convertColors(text, direction);
  const theme = direction === "oklch" && format === "theme";
  const result = !swatches.length ? "" : theme ? tailwindTheme(swatches) : output;
  const single = /^#?[\da-f]{3,8}$/i.test(text.trim());

  return (
    <>
      <div className="options">
        <Select
          label="Convert"
          value={direction}
          onChange={(next) => {
            setDirection(next);
            if (text === samples[direction]) setText(samples[next]);
          }}
          options={[
            ["oklch", "HEX to OKLCH"],
            ["hex", "OKLCH to HEX"],
          ]}
        />
        {direction === "oklch" && (
          <Select
            label="Output"
            value={format}
            onChange={setFormat}
            options={[
              ["same", "My text with the colors replaced"],
              ["theme", "Tailwind v4 @theme block"],
            ]}
          />
        )}
      </div>
      <div className="io">
        <TextArea
          label="Paste a color, a list, or a whole stylesheet"
          value={text}
          onChange={setText}
          placeholder={direction === "oklch" ? "#8950fa" : "oklch(58% 0.24 293)"}
        />
        <TextArea label="Result" value={result} />
      </div>
      {!swatches.length && text.trim() && (
        <p role="alert">
          {direction === "oklch"
            ? single
              ? "Start the color with # and use 3, 4, 6, or 8 digits, like #8950fa."
              : "No hex colors found. They look like #8950fa."
            : "No OKLCH colors found. They look like oklch(58% 0.24 293)."}
        </p>
      )}
      <div className="actions">
        <Copy text={result} label="Copy result" />
        <button type="button" className="action ghost" onClick={() => setText("")}>
          Clear
        </button>
      </div>
      {swatches.length > 0 && (
        <ul className="swatch-list" aria-label="Colors found">
          {swatches.slice(0, 60).map((swatch) => (
            <li key={swatch.source}>
              <span style={{ background: direction === "oklch" ? swatch.source : swatch.result }} />
              <code>{swatch.source}</code>
              <code>{swatch.result}</code>
              {swatch.clipped && <em>Too vivid for HEX, so this is the clipped color</em>}
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
