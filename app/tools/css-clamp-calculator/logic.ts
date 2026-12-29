export type ClampInput = {
  minSize: number;
  maxSize: number;
  minWidth: number;
  maxWidth: number;
  root: number;
  unit: "rem" | "px";
};

const trim = (value: number, digits = 4) => String(+value.toFixed(digits));

function line({ minSize, maxSize, minWidth, maxWidth }: ClampInput) {
  const slope = (maxSize - minSize) / (maxWidth - minWidth);
  return { slope, intercept: minSize - slope * minWidth };
}

export function clampCss(input: ClampInput) {
  const { slope, intercept } = line(input);
  const size = (px: number) =>
    input.unit === "rem" ? `${trim(px / input.root)}rem` : `${trim(px, 2)}px`;
  if (!slope) return size(input.minSize);
  const low = Math.min(input.minSize, input.maxSize);
  const high = Math.max(input.minSize, input.maxSize);
  const vw = `${trim(Math.abs(slope) * 100)}vw`;
  return `clamp(${size(low)}, ${size(intercept)} ${slope < 0 ? "-" : "+"} ${vw}, ${size(high)})`;
}

/** The size in pixels at a given viewport width. */
export function sizeAt(input: ClampInput, width: number) {
  const { slope, intercept } = line(input);
  const low = Math.min(input.minSize, input.maxSize);
  const high = Math.max(input.minSize, input.maxSize);
  return Math.min(high, Math.max(low, intercept + slope * width));
}

const zoomLevels = [1.1, 1.25, 1.5, 1.75, 2, 2.5, 3, 4, 5];

/**
 * Zooming shrinks the viewport, so vw-based text can fail to reach 200% of its size (WCAG 1.4.4).
 * Returns the range of window widths where no zoom level up to 500% doubles the text.
 */
export function zoomProblem(input: ClampInput) {
  let from = 0;
  let to = 0;
  for (let width = 320; width <= 3840; width += 10) {
    const base = sizeAt(input, width);
    const best = Math.max(...zoomLevels.map((zoom) => (zoom * sizeAt(input, width / zoom)) / base));
    if (best < 2 - 1e-6) {
      from ||= width;
      to = width;
    }
  }
  return from ? { from, to } : null;
}
