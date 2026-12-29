"use client";

import { useState } from "react";
import { Copy } from "../../copy";
import { Field, Select, TextArea } from "../ui";
import { exportShades, makeShades, parseColor } from "./logic";

function Contrast({ ratio }: { ratio: number }) {
  // Round down, so 4.49 is never shown as a pass.
  const shown = (Math.floor(ratio * 10) / 10).toFixed(1);
  return (
    <td className={ratio >= 4.5 ? "pass" : undefined}>
      {shown} {ratio >= 4.5 ? "Good" : ratio >= 3 ? "Large text only" : "Too low"}
    </td>
  );
}

export function PaletteTool() {
  const [color, setColor] = useState("#8950fa");
  const [hex, setHex] = useState(color);
  const [count, setCount] = useState<"5" | "11">("5");
  const [name, setName] = useState("brand");
  const [format, setFormat] = useState<"css" | "tailwind" | "list">("css");
  const shades = makeShades(color, count === "5" ? 5 : 11);
  const output = exportShades(shades, name, format);

  function update(value: string) {
    setHex(value);
    const parsed = parseColor(value);
    if (parsed) setColor(parsed);
  }

  return (
    <>
      <div className="options">
        <Field label="Base color">
          <input type="color" value={color} onChange={(e) => update(e.target.value)} />
        </Field>
        <Field label="HEX code">
          <input value={hex} spellCheck={false} onChange={(e) => update(e.target.value)} />
        </Field>
        <Select
          label="Number of shades"
          value={count}
          onChange={setCount}
          options={[
            ["5", "5 (two tints, two shades)"],
            ["11", "11 (50 to 950, like Tailwind)"],
          ]}
        />
      </div>
      {!parseColor(hex) && <p role="alert">Enter a HEX code with 3 or 6 digits, like #8950fa.</p>}
      <div className="strip" aria-hidden="true">
        {shades.map((shade) => (
          <span key={shade.step} style={{ background: shade.hex }} />
        ))}
      </div>
      <div className="scroll">
        <table>
          <thead>
            <tr>
              <th scope="col">Shade</th>
              <th scope="col">HEX</th>
              <th scope="col">White text on it</th>
              <th scope="col">Black text on it</th>
              <th scope="col">
                <span className="sr-only">Copy</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {shades.map((shade) => (
              <tr key={shade.step}>
                <th scope="row">{shade.step}</th>
                <td>
                  <code>{shade.hex}</code>
                </td>
                <Contrast ratio={shade.onWhite} />
                <Contrast ratio={shade.onBlack} />
                <td>
                  <Copy text={shade.hex} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="options">
        <Select
          label="Export as"
          value={format}
          onChange={setFormat}
          options={[
            ["css", "CSS variables"],
            ["tailwind", "Tailwind v4 theme"],
            ["list", "List of HEX codes"],
          ]}
        />
        {format !== "list" && (
          <Field label="Color name">
            <input value={name} placeholder="brand" onChange={(e) => setName(e.target.value)} />
          </Field>
        )}
      </div>
      <TextArea label="Your palette" value={output} />
      <div className="actions">
        <Copy text={output} label="Copy palette" />
      </div>
    </>
  );
}
