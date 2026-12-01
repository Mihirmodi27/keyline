/**
 * Just enough PNG to crop a screenshot without a browser or an image library:
 * read a PNG's size, decode the 8-bit, non-interlaced PNGs a browser writes,
 * and encode a region of one as a PNG of its own. The plan page uses it to
 * embed only the boxed part of each sample screen (plan.mjs, --inline).
 *
 * Other PNGs (palette, 16-bit, interlaced) aren't decoded: `decodePng` and
 * `cropPng` return null, and the caller uses the file as it is.
 */
import { closeSync, openSync, readSync } from "node:fs";
import { deflateSync, inflateSync } from "node:zlib";

const SIGNATURE = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

/** Bytes per pixel for each colour type at 8 bits a channel: grey, RGB, grey + alpha, RGBA. */
const CHANNELS = { 0: 1, 2: 3, 4: 2, 6: 4 };

/** The width and height in a PNG's first 24 bytes; null when they aren't a PNG's. */
export function pngHeader(head) {
  if (head.length < 24 || !head.subarray(0, 8).equals(SIGNATURE) || head.toString("latin1", 12, 16) !== "IHDR") return null;
  return { width: head.readUInt32BE(16), height: head.readUInt32BE(20) };
}

/** The width and height of the PNG at `file`, read from its header alone; null for any other file. */
export function pngSize(file) {
  const head = Buffer.alloc(24);
  const fd = openSync(file, "r");
  try {
    readSync(fd, head, 0, 24, 0);
  } finally {
    closeSync(fd);
  }
  return pngHeader(head);
}

/** The Paeth predictor: of left, up and up-left, the one nearest left + up − up-left. */
function paeth(a, b, c) {
  const p = a + b - c;
  const pa = Math.abs(p - a);
  const pb = Math.abs(p - b);
  const pc = Math.abs(p - c);
  return pa <= pb && pa <= pc ? a : pb <= pc ? b : c;
}

/**
 * The pixels of a PNG, unfiltered, row after row: `{ width, height,
 * colorType, bpp, pixels }`. Only the first `rows` rows are decoded when
 * given (a row needs the one above it, never the one below). Null for a PNG
 * it doesn't decode (see above) or a buffer that isn't one.
 */
export function decodePng(buf, { rows } = {}) {
  const size = pngHeader(buf);
  if (!size) return null;
  const [bitDepth, colorType, , , interlace] = buf.subarray(24, 29);
  const bpp = CHANNELS[colorType];
  if (bitDepth !== 8 || !bpp || interlace !== 0) return null;
  const data = [];
  for (let at = 8; at + 8 <= buf.length; ) {
    const length = buf.readUInt32BE(at);
    const type = buf.toString("latin1", at + 4, at + 8);
    if (type === "IDAT") data.push(buf.subarray(at + 8, at + 8 + length));
    if (type === "IEND") break;
    at += 12 + length;
  }
  const { width, height } = size;
  const stride = width * bpp;
  const raw = inflateSync(Buffer.concat(data));
  if (raw.length < height * (stride + 1)) return null;
  const pixels = Buffer.alloc(height * stride);
  for (let y = 0; y < Math.min(height, rows ?? height); y++) {
    const filter = raw[y * (stride + 1)];
    const line = raw.subarray(y * (stride + 1) + 1, (y + 1) * (stride + 1));
    const row = y * stride;
    const prev = row - stride;
    for (let i = 0; i < stride; i++) {
      const left = i >= bpp ? pixels[row + i - bpp] : 0;
      const up = y > 0 ? pixels[prev + i] : 0;
      const upLeft = y > 0 && i >= bpp ? pixels[prev + i - bpp] : 0;
      const predicted = filter === 1 ? left : filter === 2 ? up : filter === 3 ? (left + up) >> 1 : filter === 4 ? paeth(left, up, upLeft) : 0;
      pixels[row + i] = (line[i] + predicted) & 0xff;
    }
  }
  return { width, height, colorType, bpp, pixels };
}

/** CRC-32 as PNG chunks carry it. */
function crc32(buf) {
  let c = ~0;
  for (const byte of buf) {
    c ^= byte;
    for (let k = 0; k < 8; k++) c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
  }
  return ~c >>> 0;
}

function chunk(type, data) {
  const out = Buffer.alloc(12 + data.length);
  out.writeUInt32BE(data.length, 0);
  out.write(type, 4, "latin1");
  data.copy(out, 8);
  out.writeUInt32BE(crc32(out.subarray(4, 8 + data.length)), 8 + data.length);
  return out;
}

/** Encode decoded pixels as a PNG, each row with the Sub filter, which suits flat interface screens. */
export function encodePng({ width, height, colorType, bpp, pixels }) {
  const stride = width * bpp;
  const raw = Buffer.alloc(height * (stride + 1));
  for (let y = 0; y < height; y++) {
    const at = y * (stride + 1);
    raw[at] = 1;
    for (let i = 0; i < stride; i++) raw[at + 1 + i] = (pixels[y * stride + i] - (i >= bpp ? pixels[y * stride + i - bpp] : 0)) & 0xff;
  }
  const header = Buffer.alloc(13);
  header.writeUInt32BE(width, 0);
  header.writeUInt32BE(height, 4);
  header[8] = 8;
  header[9] = colorType;
  return Buffer.concat([SIGNATURE, chunk("IHDR", header), chunk("IDAT", deflateSync(raw, { level: 9 })), chunk("IEND", Buffer.alloc(0))]);
}

/**
 * The region `{ x, y, w, h }` (whole pixels, inside the image) of the PNG in
 * `buf`, as a PNG of its own. Null when the PNG isn't one `decodePng` reads.
 */
export function cropPng(buf, { x, y, w, h }) {
  const image = decodePng(buf, { rows: y + h });
  if (!image) return null;
  const { width, bpp } = image;
  const pixels = Buffer.alloc(w * h * bpp);
  for (let row = 0; row < h; row++) image.pixels.copy(pixels, row * w * bpp, ((y + row) * width + x) * bpp, ((y + row) * width + x + w) * bpp);
  return encodePng({ ...image, width: w, height: h, pixels });
}
