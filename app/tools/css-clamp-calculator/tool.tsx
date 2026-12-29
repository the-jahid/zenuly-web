"use client";

import { useState } from "react";
import { Copy } from "../../copy";
import { Notes, NumberField, Select } from "../ui";
import { clampCss, sizeAt, zoomProblem, type ClampInput } from "./logic";

const widths = [320, 375, 768, 1024, 1280, 1440, 1920];

export function ClampTool() {
  const [minSize, setMinSize] = useState("32");
  const [maxSize, setMaxSize] = useState("56");
  const [minWidth, setMinWidth] = useState("360");
  const [maxWidth, setMaxWidth] = useState("1280");
  const [root, setRoot] = useState("16");
  const [unit, setUnit] = useState<ClampInput["unit"]>("rem");
  const [property, setProperty] = useState("font-size");
  const [preview, setPreview] = useState(768);

  const input: ClampInput = {
    minSize: +minSize,
    maxSize: +maxSize,
    minWidth: +minWidth,
    maxWidth: +maxWidth,
    root: +root,
    unit,
  };
  const problem = [minSize, maxSize, minWidth, maxWidth, root].some((value) => !(+value > 0))
    ? "Enter a number above zero in every field."
    : input.minWidth >= input.maxWidth
      ? "The largest screen width has to be bigger than the smallest one."
      : "";
  const css = problem ? "" : `${property}: ${clampCss(input)};`;
  const isText = property === "font-size";
  const zoom = !problem && isText ? zoomProblem(input) : null;

  return (
    <>
      <div className="options">
        <NumberField label="Smallest size (px)" min={1} value={minSize} onChange={setMinSize} />
        <NumberField label="Largest size (px)" min={1} value={maxSize} onChange={setMaxSize} />
        <NumberField label="From screen width (px)" min={1} value={minWidth} onChange={setMinWidth} />
        <NumberField label="To screen width (px)" min={1} value={maxWidth} onChange={setMaxWidth} />
      </div>
      <div className="options">
        <Select
          label="Property"
          value={property}
          onChange={setProperty}
          options={["font-size", "padding", "margin", "gap", "border-radius"].map((name) => [name, name] as const)}
        />
        <Select
          label="Output unit"
          value={unit}
          onChange={setUnit}
          options={[
            ["rem", "rem"],
            ["px", "px"],
          ]}
        />
        <NumberField label="Root font size (px)" min={1} value={root} onChange={setRoot} />
      </div>
      {problem ? (
        <p role="alert">{problem}</p>
      ) : (
        <>
          <div className="result-line">
            <code>{css}</code>
            <Copy text={css} />
          </div>
          {isText && (
            <Notes
              tone={zoom ? "warn" : "ok"}
              items={[
                zoom
                  ? `Between ${zoom.from}px and ${zoom.to}px wide, browser zoom cannot double this text, which WCAG 1.4.4 asks for. Raise the smallest size or lower the largest one.`
                  : "Passes the zoom check. Browser zoom can double this text at every screen width.",
              ]}
            />
          )}
          <div className="stage">
            <label className="field">
              <span>
                Preview at {preview}px wide: {+sizeAt(input, preview).toFixed(1)}px
              </span>
              <input
                type="range"
                min={320}
                max={1920}
                value={preview}
                onChange={(e) => setPreview(+e.target.value)}
              />
            </label>
            {isText ? (
              <p style={{ fontSize: sizeAt(input, preview) }}>Quick brown fox</p>
            ) : (
              <span className="bar" style={{ width: sizeAt(input, preview) }} />
            )}
          </div>
          <div className="scroll">
            <table>
              <thead>
                <tr>
                  <th scope="row">Screen width</th>
                  {widths.map((width) => (
                    <th key={width} scope="col">
                      {width}px
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                <tr>
                  <th scope="row">Size</th>
                  {widths.map((width) => (
                    <td key={width}>{+sizeAt(input, width).toFixed(1)}px</td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </>
      )}
    </>
  );
}
