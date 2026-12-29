const MAX_SIDE = 8192;
const MAX_PIXELS = 24_000_000;

/** The other side of the picture, so the proportions stay the same. */
export const matching = (side: number, from: number, to: number) => Math.max(1, Math.round((side * to) / from));

export const fits = (width: number, height: number) =>
  Number.isInteger(width) && Number.isInteger(height) && width > 0 && height > 0 &&
  width <= MAX_SIDE && height <= MAX_SIDE && width * height <= MAX_PIXELS;

export const formatBytes = (bytes: number) =>
  bytes < 1e6 ? `${Math.max(1, Math.round(bytes / 1000))} KB` : `${(bytes / 1e6).toFixed(1)} MB`;

export function outputName(name: string, width: number, type: string) {
  const base = name.replace(/\.[^.]+$/, "") || "image";
  return `${base}-${width}.${type === "image/jpeg" ? "jpg" : type.split("/")[1]}`;
}
