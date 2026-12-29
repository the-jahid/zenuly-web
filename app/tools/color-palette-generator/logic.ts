/** Share of white (minus) or black (plus) mixed into the base color. */
const scales = {
  5: { 100: -0.72, 300: -0.38, 500: 0, 700: 0.28, 900: 0.56 },
  11: { 50: -0.93, 100: -0.86, 200: -0.72, 300: -0.52, 400: -0.27, 500: 0, 600: 0.14, 700: 0.28, 800: 0.42, 900: 0.56, 950: 0.72 },
} as const;

export type Count = keyof typeof scales;
export type Shade = { step: string; hex: string; onWhite: number; onBlack: number };

/** Accepts #8950fa, 8950fa, #85f, and spaces around them. */
export function parseColor(text: string) {
  const digits = /^\s*#?([\da-f]{6}|[\da-f]{3})\s*$/i.exec(text)?.[1].toLowerCase();
  return digits ? "#" + (digits.length === 3 ? digits.replace(/./g, "$&$&") : digits) : null;
}

const channels = (hex: string) => hex.slice(1).match(/../g)!.map((pair) => parseInt(pair, 16));

/** Relative luminance as defined by WCAG 2. */
function luminance(hex: string) {
  const [r, g, b] = channels(hex).map((value) => {
    const c = value / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function makeShades(hex: string, count: Count): Shade[] {
  return Object.entries(scales[count]).map(([step, amount]) => {
    const mixed =
      "#" +
      channels(hex)
        .map((base) => Math.round(base * (1 - Math.abs(amount)) + Math.max(-amount, 0) * 255).toString(16).padStart(2, "0"))
        .join("");
    const light = luminance(mixed);
    return { step, hex: mixed, onWhite: 1.05 / (light + 0.05), onBlack: (light + 0.05) / 0.05 };
  });
}

export function exportShades(shades: Shade[], name: string, format: "css" | "tailwind" | "list") {
  const base = name.trim().toLowerCase().replace(/[^a-z\d]+/g, "-").replace(/^-+|-+$/g, "") || "brand";
  if (format === "list") return shades.map((shade) => shade.hex).join("\n");
  const [open, prefix] = format === "css" ? [":root", "--"] : ["@theme", "--color-"];
  return `${open} {\n${shades.map((shade) => `  ${prefix}${base}-${shade.step}: ${shade.hex};`).join("\n")}\n}`;
}
