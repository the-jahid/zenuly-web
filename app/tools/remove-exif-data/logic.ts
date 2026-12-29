export type Details = Record<string, string>;
export type Cleaned = {
  data: Uint8Array<ArrayBuffer>;
  type: "image/jpeg" | "image/png" | "image/webp";
  /** What was removed, by name, with its size in bytes. */
  removed: { name: string; bytes: number }[];
  details: Details;
  gps: { lat: number; lon: number } | null;
  orientation: number;
};

const ascii = (bytes: Uint8Array, start: number, length: number) =>
  String.fromCharCode(...bytes.subarray(start, Math.min(start + length, bytes.length)));

const typeSizes = [0, 1, 1, 2, 4, 8, 1, 1, 2, 4, 8, 4, 8];

/** Reads the few EXIF fields worth showing. Broken metadata is ignored, since it gets deleted anyway. */
export function readExif(tiff: Uint8Array) {
  const details: Details = {};
  let orientation = 1;
  let gps: Cleaned["gps"] = null;
  try {
    const view = new DataView(tiff.buffer, tiff.byteOffset, tiff.byteLength);
    const little = ascii(tiff, 0, 2) === "II";
    const u16 = (at: number) => view.getUint16(at, little);
    const u32 = (at: number) => view.getUint32(at, little);
    const directory = (at: number) => {
      const tags = new Map<number, { type: number; count: number; at: number }>();
      for (let i = 0, total = u16(at); i < total; i++) {
        const entry = at + 2 + i * 12;
        const type = u16(entry + 2);
        const count = u32(entry + 4);
        const inline = (typeSizes[type] ?? 1) * count <= 4;
        tags.set(u16(entry), { type, count, at: inline ? entry + 8 : u32(entry + 8) });
      }
      const text = (tag: number) => {
        const field = tags.get(tag);
        return field?.type === 2 ? ascii(tiff, field.at, Math.min(field.count, 200)).replace(/\0[\s\S]*$/, "").trim() : "";
      };
      const degrees = (tag: number) => {
        const field = tags.get(tag);
        if (field?.type !== 5 || field.count < 3) return NaN;
        const part = (i: number) => u32(field.at + i * 8) / (u32(field.at + i * 8 + 4) || 1);
        return part(0) + part(1) / 60 + part(2) / 3600;
      };
      return { tags, text, degrees };
    };
    const main = directory(u32(4));
    const rotation = main.tags.get(0x0112);
    if (rotation) orientation = u16(rotation.at);
    if (orientation < 1 || orientation > 8) orientation = 1;
    const add = (label: string, value: string) => {
      if (value) details[label] = value;
    };
    add("Camera", [main.text(0x010f), main.text(0x0110)].filter(Boolean).join(" "));
    add("Software", main.text(0x0131));
    add("Author", main.text(0x013b));
    add("Copyright", main.text(0x8298));
    const date = (value: string) => value.replace(/^(\d{4}):(\d\d):/, "$1-$2-");
    add("Date", date(main.text(0x0132)));
    const gpsField = main.tags.get(0x8825);
    if (gpsField) {
      const location = directory(u32(gpsField.at));
      const lat = location.degrees(2) * (location.text(1) === "S" ? -1 : 1);
      const lon = location.degrees(4) * (location.text(3) === "W" ? -1 : 1);
      if (Number.isFinite(lat) && Number.isFinite(lon) && (lat || lon)) gps = { lat, lon };
    }
    const exifField = main.tags.get(0x8769);
    if (exifField) {
      const exif = directory(u32(exifField.at));
      add("Date", date(exif.text(0x9003)));
      add("Lens", exif.text(0xa434));
      add("Camera serial number", exif.text(0xa431));
    }
  } catch {
    // Truncated or malformed EXIF.
  }
  return { details, orientation, gps };
}

/** The smallest valid EXIF block: only the rotation, so the photo still opens the right way up. */
function orientationTiff(orientation: number) {
  return new Uint8Array([
    0x4d, 0x4d, 0, 0x2a, 0, 0, 0, 8, 0, 1, 0x01, 0x12, 0, 3, 0, 0, 0, 1, 0, orientation, 0, 0, 0, 0, 0, 0,
  ]);
}

function concat(parts: Uint8Array[]) {
  const result = new Uint8Array(parts.reduce((sum, part) => sum + part.length, 0));
  let at = 0;
  for (const part of parts) {
    result.set(part, at);
    at += part.length;
  }
  return result;
}

const u32be = (value: number) => new Uint8Array([value >>> 24, value >>> 16, value >>> 8, value]);
const u32le = (value: number) => new Uint8Array([value, value >>> 8, value >>> 16, value >>> 24]);
const letters = (text: string) => Uint8Array.from(text, (char) => char.charCodeAt(0));

function crc32(bytes: Uint8Array) {
  let crc = -1;
  for (const byte of bytes) {
    crc ^= byte;
    for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}

type Scan = Pick<Cleaned, "removed" | "details" | "gps" | "orientation">;

function newScan() {
  const scan: Scan = { removed: [], details: {}, gps: null, orientation: 1 };
  const drop = (name: string, bytes: number) => {
    const known = scan.removed.find((item) => item.name === name);
    if (known) known.bytes += bytes;
    else scan.removed.push({ name, bytes });
  };
  /** Returns true when the block is already the minimal one this tool writes. */
  const exif = (tiff: Uint8Array) => {
    const found = readExif(tiff);
    Object.assign(scan.details, found.details);
    scan.gps ??= found.gps;
    scan.orientation = found.orientation;
    const minimal = orientationTiff(found.orientation);
    return found.orientation > 1 && tiff.length === minimal.length && tiff.every((byte, i) => byte === minimal[i]);
  };
  return { scan, drop, exif };
}

function cleanJpeg(bytes: Uint8Array): Cleaned {
  const { scan, drop, exif } = newScan();
  const body: Uint8Array[] = [];
  let at = 2;
  let ended = false;
  while (at < bytes.length && !ended) {
    if (bytes[at] !== 0xff) throw new Error("This JPEG is damaged, so it was left alone.");
    while (bytes[at + 1] === 0xff) at++;
    const marker = bytes[at + 1];
    if (marker === 0xd9) {
      body.push(bytes.subarray(at, at + 2));
      at += 2;
      ended = true;
      break;
    }
    const length = (bytes[at + 2] << 8) | bytes[at + 3];
    let end = at + 2 + length;
    if (!(length >= 2) || end > bytes.length) throw new Error("This JPEG is damaged, so it was left alone.");
    const size = end - at;
    const label = ascii(bytes, at + 4, 32);
    if (marker === 0xda) {
      // Compressed pixels follow the scan header and run until the next real marker.
      while (end < bytes.length && !(bytes[end] === 0xff && bytes[end + 1] !== 0 && !(bytes[end + 1] >= 0xd0 && bytes[end + 1] <= 0xd7) && bytes[end + 1] !== 0xff)) end++;
      body.push(bytes.subarray(at, end));
    } else if (marker === 0xe1 && label.startsWith("Exif\0")) {
      if (!exif(bytes.subarray(at + 10, end))) drop("EXIF", size);
    } else if (marker === 0xe1) drop("XMP", size);
    else if (marker === 0xed) drop("IPTC", size);
    else if (marker === 0xfe) drop("Comments", size);
    else if (marker === 0xeb) drop("Content Credentials", size);
    else if (
      (marker >= 0xe0 && marker <= 0xef) &&
      !(marker === 0xe0 && label.startsWith("JFIF\0")) &&
      !(marker === 0xe2 && label.startsWith("ICC_PROFILE\0")) &&
      !(marker === 0xee && label.startsWith("Adobe"))
    )
      drop("Other app data", size);
    else body.push(bytes.subarray(at, end));
    at = end;
  }
  // Phones append previews and depth maps after the photo, and those can carry EXIF of their own.
  if (at < bytes.length) drop("Embedded extra images", bytes.length - at);
  const start: Uint8Array[] = [bytes.subarray(0, 2)];
  // JFIF has to stay first when it is there.
  if (body[0]?.[1] === 0xe0) start.push(body.shift()!);
  if (scan.orientation > 1) {
    const payload = concat([letters("Exif\0\0"), orientationTiff(scan.orientation)]);
    start.push(new Uint8Array([0xff, 0xe1, 0, payload.length + 2]), payload);
  }
  return { ...scan, type: "image/jpeg", data: concat([...start, ...body]) };
}

const pngChunks = new Set(
  "IHDR PLTE IDAT IEND tRNS cHRM gAMA iCCP sBIT sRGB cICP mDCV mDCv cLLI cLLi bKGD hIST pHYs sPLT acTL fcTL fdAT".split(" "),
);

function cleanPng(bytes: Uint8Array): Cleaned {
  const { scan, drop, exif } = newScan();
  const body: Uint8Array[] = [bytes.subarray(0, 8)];
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let at = 8;
  while (at + 12 <= bytes.length) {
    const length = view.getUint32(at);
    const name = ascii(bytes, at + 4, 4);
    const end = at + 12 + length;
    if (end > bytes.length) throw new Error("This PNG is damaged, so it was left alone.");
    if (pngChunks.has(name)) body.push(bytes.subarray(at, end));
    else if (name === "eXIf") {
      if (!exif(bytes.subarray(at + 8, end - 4))) drop("EXIF", end - at);
    } else drop(/^(tEXt|zTXt|iTXt)$/.test(name) ? "Text notes and XMP" : name === "tIME" ? "Edit time" : name === "caBX" ? "Content Credentials" : "Other app data", end - at);
    at = end;
    if (name === "IEND") break;
  }
  if (at < bytes.length) drop("Data after the image", bytes.length - at);
  if (scan.orientation > 1) {
    const tiff = orientationTiff(scan.orientation);
    const chunk = concat([letters("eXIf"), tiff]);
    body.splice(2, 0, u32be(tiff.length), chunk, u32be(crc32(chunk)));
  }
  return { ...scan, type: "image/png", data: concat(body) };
}

function cleanWebp(bytes: Uint8Array): Cleaned {
  const { scan, drop, exif } = newScan();
  const body: Uint8Array[] = [];
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  let header: Uint8Array | undefined;
  let at = 12;
  while (at + 8 <= bytes.length) {
    const name = ascii(bytes, at, 4);
    const length = view.getUint32(at + 4, true);
    const end = Math.min(at + 8 + length + (length & 1), bytes.length);
    if (at + 8 + length > bytes.length) throw new Error("This WebP is damaged, so it was left alone.");
    if (name === "VP8X") {
      header = bytes.slice(at, end);
      header[8] &= ~0x0c; // EXIF and XMP flags
      body.push(header);
    } else if (["VP8 ", "VP8L", "ALPH", "ANIM", "ANMF", "ICCP"].includes(name)) body.push(bytes.subarray(at, end));
    else if (name === "EXIF") {
      const prefix = ascii(bytes, at + 8, 6) === "Exif\0\0" ? 6 : 0;
      if (!exif(bytes.subarray(at + 8 + prefix, at + 8 + length))) drop("EXIF", end - at);
    } else drop(name === "XMP " ? "XMP" : name === "C2PA" ? "Content Credentials" : "Other app data", end - at);
    at = end;
  }
  if (scan.orientation > 1 && header) {
    const tiff = orientationTiff(scan.orientation);
    header[8] |= 0x08;
    body.push(letters("EXIF"), u32le(tiff.length), tiff);
  }
  const content = concat(body);
  return {
    ...scan,
    type: "image/webp",
    data: concat([letters("RIFF"), u32le(content.length + 4), letters("WEBP"), content]),
  };
}

export function cleanPhoto(bytes: Uint8Array): Cleaned {
  if (bytes[0] === 0xff && bytes[1] === 0xd8) return cleanJpeg(bytes);
  if (ascii(bytes, 1, 3) === "PNG") return cleanPng(bytes);
  if (ascii(bytes, 0, 4) === "RIFF" && ascii(bytes, 8, 4) === "WEBP") return cleanWebp(bytes);
  if (/^ftyp(hei|hev|mif|msf|avi)/.test(ascii(bytes, 4, 8)))
    throw new Error("HEIC and AVIF photos are not supported yet. Export the photo as a JPEG and try again.");
  throw new Error("Choose a JPEG, PNG, or WebP photo.");
}
