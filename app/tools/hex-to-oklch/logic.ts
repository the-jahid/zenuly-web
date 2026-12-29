export type Rgb = { r: number; g: number; b: number; a: number };
export type Swatch = { source: string; result: string; clipped: boolean; name?: string };

const trim = (value: number, digits: number) => String(+value.toFixed(digits));
const toLinear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
const toGamma = (c: number) => (c <= 0.0031308 ? c * 12.92 : 1.055 * c ** (1 / 2.4) - 0.055);

function parseHex(hex: string): Rgb {
  let digits = hex.slice(1);
  if (digits.length < 5) digits = digits.replace(/./g, "$&$&");
  const [r, g, b, a = 255] = digits.match(/../g)!.map((pair) => parseInt(pair, 16));
  return { r, g, b, a: a / 255 };
}

/** Conversion matrices: Björn Ottosson, "A perceptual color space for image processing". */
export function hexToOklch(hex: string) {
  const { r, g, b, a } = parseHex(hex);
  const [lr, lg, lb] = [r, g, b].map((c) => toLinear(c / 255));
  const l = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb);
  const m = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb);
  const s = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb);
  const L = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
  const A = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
  const B = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
  const chroma = Math.hypot(A, B);
  const gray = chroma < 0.0002;
  const hue = gray ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360;
  const alpha = a < 1 ? ` / ${trim(a * 100, 1)}%` : "";
  // Short values first. A few colors, mostly dark blues, need another digit to convert back exactly.
  for (let extra = 0; ; extra++) {
    const values = [+trim(L, 4 + extra), gray ? 0 : +trim(chroma, 4 + extra), +trim(hue, 2 + extra)] as const;
    if (extra === 3 || oklchToHex(...values, a).hex === oklchToHex(L, chroma, hue, a).hex)
      return `oklch(${trim(values[0] * 100, 2 + extra)}% ${values[1]} ${values[2]}${alpha})`;
  }
}

export function oklchToHex(L: number, C: number, H: number, alpha = 1) {
  const a = C * Math.cos((H * Math.PI) / 180);
  const b = C * Math.sin((H * Math.PI) / 180);
  const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3;
  const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3;
  const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3;
  const linear = [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ];
  const channels = linear.map((c) => toGamma(Math.min(1, Math.max(0, c))));
  if (alpha < 1) channels.push(alpha);
  return {
    hex: "#" + channels.map((c) => Math.round(c * 255).toString(16).padStart(2, "0")).join(""),
    clipped: linear.some((c) => c < -0.0015 || c > 1.0015),
  };
}

// The lookbehind skips ids inside URLs, attributes, and HTML entities.
const hexPattern = /(?<![\w/&-]|url\(["']?|href=["'])#(?:[\da-f]{8}|[\da-f]{6}|[\da-f]{3,4})(?![\w-])/gi;
const oklchPattern =
  /oklch\(\s*([\d.]+)(%?)\s+([\d.]+)(%?)\s+(-?[\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+)(%?)\s*)?\)/gi;

/** An id selector such as "#add { … }" looks like a color. The next delimiter tells them apart. */
const isSelector = (text: string, end: number) => /^[^;{}]*\{/.test(text.slice(end, end + 400));

const nameBefore = (text: string, start: number) =>
  /(?:--)?([a-z][\w-]*)["']?\s*[:=]\s*["']?$/i.exec(text.slice(Math.max(0, start - 80), start))?.[1];

export function convertColors(text: string, direction: "oklch" | "hex") {
  const swatches = new Map<string, Swatch>();
  const add = (source: string, result: string, clipped: boolean, start: number) => {
    const key = source.toLowerCase();
    const name = nameBefore(text, start);
    const known = swatches.get(key);
    if (!known) swatches.set(key, { source, result, clipped, name });
    else known.name ??= name;
    return result;
  };
  const output =
    direction === "oklch"
      ? text.replace(hexPattern, (hex: string, start: number) =>
          isSelector(text, start + hex.length) ? hex : add(hex, hexToOklch(hex), false, start),
        )
      : text.replace(oklchPattern, (source, l, lUnit, c, cUnit, h, alpha, alphaUnit, start) => {
          const { hex, clipped } = oklchToHex(
            lUnit ? l / 100 : +l,
            cUnit ? (c / 100) * 0.4 : +c,
            +h,
            alpha === undefined ? 1 : Math.min(1, alphaUnit ? alpha / 100 : +alpha),
          );
          return add(source, hex, clipped, start);
        });
  return { output, swatches: [...swatches.values()] };
}

const properties = /^(color|background|background-color|border|border-color|fill|stroke|outline|outline-color|box-shadow)$/i;

/** A Tailwind v4 @theme block. Colors keep the name they had in the source, where there was one. */
export function tailwindTheme(swatches: Swatch[]) {
  const used = new Set<string>();
  const lines = swatches.map(({ name, result }, index) => {
    const base =
      name && !properties.test(name)
        ? name.toLowerCase().replace(/_/g, "-").replace(/^color-/, "")
        : `custom-${index + 1}`;
    let unique = base;
    for (let n = 2; used.has(unique); n++) unique = `${base}-${n}`;
    used.add(unique);
    return `  --color-${unique}: ${result};`;
  });
  return `@theme {\n${lines.join("\n")}\n}`;
}
