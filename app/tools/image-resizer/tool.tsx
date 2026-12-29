"use client";

import { useEffect, useRef, useState } from "react";
import { DropZone, NumberField, saveFile, Select } from "../ui";
import { fits, formatBytes, matching, outputName } from "./logic";

type Picture = { image: HTMLImageElement; name: string; bytes: number };
type Format = "image/jpeg" | "image/png" | "image/webp";

const widths = [640, 1200, 1600, 1920];

export function ImageTool() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [picture, setPicture] = useState<Picture>();
  const [width, setWidth] = useState("");
  const [height, setHeight] = useState("");
  const [format, setFormat] = useState<Format>("image/jpeg");
  const [quality, setQuality] = useState(85);
  const [result, setResult] = useState<{ key: string; blob: Blob }>();
  const [error, setError] = useState("");

  const valid = fits(+width, +height);
  const lossy = format !== "image/png";
  const key = [picture?.image.src, width, height, format, lossy && quality].join();
  const ready = valid && result?.key === key ? result.blob : undefined;

  useEffect(() => {
    const target = canvas.current;
    if (!picture || !valid || !target) return;
    let current = true;
    const timer = setTimeout(() => {
      target.width = +width;
      target.height = +height;
      const context = target.getContext("2d")!;
      if (format === "image/jpeg") {
        context.fillStyle = "white";
        context.fillRect(0, 0, target.width, target.height);
      }
      context.imageSmoothingQuality = "high";
      context.drawImage(picture.image, 0, 0, target.width, target.height);
      target.toBlob(
        (blob) => {
          if (!current) return;
          if (blob) setResult({ key, blob });
          else setError("Your browser could not make an image this large. Try a smaller width.");
        },
        format,
        quality / 100,
      );
    }, 120);
    return () => {
      current = false;
      clearTimeout(timer);
    };
  }, [picture, width, height, valid, format, quality, key]);

  function resize(side: "width" | "height", value: string) {
    if (!picture) return;
    setError("");
    const { width: fullWidth, height: fullHeight } = picture.image;
    if (side === "width") {
      setWidth(value);
      setHeight(+value > 0 ? String(matching(+value, fullWidth, fullHeight)) : "");
    } else {
      setHeight(value);
      setWidth(+value > 0 ? String(matching(+value, fullHeight, fullWidth)) : "");
    }
  }

  function load([file]: File[]) {
    if (!file) return;
    setError("");
    const image = new Image();
    image.onload = () => {
      URL.revokeObjectURL(image.src);
      const start = Math.min(1280, image.width);
      setPicture({ image, name: file.name, bytes: file.size });
      setWidth(String(start));
      setHeight(String(matching(start, image.width, image.height)));
      if (file.type === "image/png" || file.type === "image/webp") setFormat(file.type);
      else setFormat("image/jpeg");
    };
    image.onerror = () => {
      URL.revokeObjectURL(image.src);
      setPicture(undefined);
      setError("Unable to read that image. Choose a JPEG, PNG, or WebP file.");
    };
    image.src = URL.createObjectURL(file);
  }

  return (
    <>
      <DropZone
        label={picture ? "Choose another image" : "Choose an image or drop it here"}
        hint="JPEG, PNG, or WebP. It stays on your device."
        accept="image/png,image/jpeg,image/webp"
        onFiles={load}
      />
      {error && <p role="alert">{error}</p>}
      {picture && (
        <>
          <p>
            <b>{picture.name}</b> is {picture.image.width} × {picture.image.height} pixels and {formatBytes(picture.bytes)}.
          </p>
          <div className="actions presets">
            {widths.map((preset) => (
              <button
                type="button"
                key={preset}
                className="action ghost"
                aria-pressed={+width === preset}
                onClick={() => resize("width", String(preset))}
              >
                {preset}px wide
              </button>
            ))}
            <button type="button" className="action ghost" onClick={() => resize("width", String(Math.round(picture.image.width / 2)))}>
              Half size
            </button>
          </div>
          <div className="options">
            <NumberField label="Width (px)" min={1} max={8192} value={width} onChange={(value) => resize("width", value)} />
            <NumberField label="Height (px)" min={1} max={8192} value={height} onChange={(value) => resize("height", value)} />
            <Select
              label="Format"
              value={format}
              onChange={setFormat}
              options={[
                ["image/jpeg", "JPEG"],
                ["image/webp", "WebP"],
                ["image/png", "PNG"],
              ]}
            />
            {lossy && (
              <label className="field">
                <span>Quality: {quality}</span>
                <input type="range" min={30} max={100} value={quality} onChange={(e) => setQuality(+e.target.value)} />
              </label>
            )}
          </div>
          {!valid && (
            <p role="alert">
              Enter whole numbers. The image can be up to 8,192 pixels on each side and 24 megapixels in total.
            </p>
          )}
          {valid && +width > picture.image.width && (
            <p>This is larger than the original, so it will look softer. Resizing cannot add detail.</p>
          )}
          <canvas ref={canvas} hidden={!valid} />
          {ready && ready.type !== format && (
            <p>Your browser cannot save this format, so the file will be a {ready.type.split("/")[1].toUpperCase()}.</p>
          )}
          <div className="actions">
            <button
              type="button"
              className="action"
              disabled={!ready}
              onClick={() => ready && saveFile(ready, outputName(picture.name, +width, ready.type), ready.type)}
            >
              Download {valid && `${width} × ${height}`}
            </button>
            <span aria-live="polite">
              {ready && `${formatBytes(ready.size)}, ${ready.size < picture.bytes ? `${Math.round((1 - ready.size / picture.bytes) * 100)}% smaller` : "not smaller than the original"}`}
            </span>
          </div>
        </>
      )}
    </>
  );
}
