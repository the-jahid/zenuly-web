"use client";

import { useState } from "react";
import { DropZone, saveFile } from "../ui";
import { cleanPhoto, type Cleaned } from "./logic";

type Item = { id: number; name: string; size: number; photo?: Cleaned; error?: string };

const kb = (bytes: number) =>
  bytes < 1000 ? `${bytes} bytes` : bytes < 1e6 ? `${Math.round(bytes / 1000)} KB` : `${(bytes / 1e6).toFixed(1)} MB`;

const cleanName = (name: string, type: string) =>
  `${name.replace(/\.[^.]+$/, "")}-clean.${type === "image/jpeg" ? "jpg" : type.split("/")[1]}`;

let nextId = 0;

export function ExifTool() {
  const [items, setItems] = useState<Item[]>([]);
  const ready = items.filter((item) => item.photo);

  async function add(files: File[]) {
    for (const file of files) {
      const item: Item = { id: nextId++, name: file.name, size: file.size };
      try {
        item.photo = cleanPhoto(new Uint8Array(await file.arrayBuffer()));
      } catch (error) {
        item.error = error instanceof Error ? error.message : "This file could not be read.";
      }
      setItems((current) => [...current, item]);
    }
  }
  const save = ({ name, photo }: Item) => photo && saveFile(photo.data, cleanName(name, photo.type), photo.type);

  return (
    <>
      <DropZone
        multiple
        label="Choose photos or drop them here"
        hint="JPEG, PNG, or WebP. They stay on your device."
        accept="image/jpeg,image/png,image/webp"
        onFiles={add}
      />
      <ul className="photos" aria-live="polite">
        {items.map((item) => (
          <li key={item.id}>
            <div>
              <b>{item.name}</b>
              {item.photo && (
                <button type="button" className="action" onClick={() => save(item)}>
                  Download clean photo
                </button>
              )}
            </div>
            {item.error && <p role="alert">{item.error}</p>}
            {item.photo && (
              <>
                <p>
                  {item.photo.removed.length
                    ? `Removed: ${item.photo.removed.map(({ name, bytes }) => `${name} (${kb(bytes)})`).join(", ")}.`
                    : "This photo had no metadata to remove."}{" "}
                  {kb(item.size)} before, {kb(item.photo.data.length)} after.
                </p>
                {(item.photo.gps || Object.keys(item.photo.details).length > 0) && (
                  <dl>
                    {item.photo.gps && (
                      <div className="warn">
                        <dt>Location</dt>
                        <dd>
                          {item.photo.gps.lat.toFixed(5)}, {item.photo.gps.lon.toFixed(5)}
                        </dd>
                      </div>
                    )}
                    {Object.entries(item.photo.details).map(([label, value]) => (
                      <div key={label}>
                        <dt>{label}</dt>
                        <dd>{value}</dd>
                      </div>
                    ))}
                  </dl>
                )}
              </>
            )}
          </li>
        ))}
      </ul>
      {items.length > 1 && (
        <div className="actions">
          {ready.length > 1 && (
            <button type="button" className="action" onClick={() => ready.forEach(save)}>
              Download all {ready.length}
            </button>
          )}
          <button type="button" className="action ghost" onClick={() => setItems([])}>
            Clear
          </button>
        </div>
      )}
    </>
  );
}
