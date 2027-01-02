/**
 * Draws the site's icons: an orange K on a flat black square, with no
 * rounded corners.
 *
 *   node scripts/icons.mjs
 *
 * It writes src/app/icon.svg, src/app/favicon.ico and src/app/apple-icon.png,
 * which are committed. Run it again after changing the shape or either
 * colour below; nothing runs it during a build.
 *
 * The K is written down once, as a polygon, and every size is drawn from
 * those same points. The SVG hands them to the browser; the PNG and the
 * bitmaps inside the .ico are filled here.
 */

import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";

const BLACK = [0x00, 0x00, 0x00];
const ORANGE = [0xff, 0x5a, 0x1f];
const hex = (rgb) => "#" + rgb.map((v) => v.toString(16).padStart(2, "0")).join("");

/** The square the K is drawn on, before it is scaled to a size. */
const GRID = 32;

/**
 * Inter Tight Medium's own K, as a closed polygon on that square, going
 * clockwise from the top of the stem. The stem stands on whole numbers,
 * from 6 to 10, an eighth of the square: at 16 pixels that is two whole
 * pixels and at 32 it is four, so the one upright stroke of the letter is
 * sharp at the sizes a tab shows. The arms are the letter's own slants.
 */
const K = [
  [6, 4],
  [10, 4],
  [10, 15.5],
  [10.2, 15.5],
  [20, 4],
  [24.5, 4],
  [14.9, 14.8],
  [24.6, 28],
  [20.2, 28],
  [12.4, 17.3],
  [10, 20.6],
  [10, 28],
  [6, 28],
];

/** Is this point, in the square's own numbers, inside the letter? */
function inside(px, py) {
  let hit = false;
  for (let i = 0, j = K.length - 1; i < K.length; j = i++) {
    const [xi, yi] = K[i];
    const [xj, yj] = K[j];
    if (
      yi > py !== yj > py &&
      px < ((xj - xi) * (py - yi)) / (yj - yi) + xi
    ) {
      hit = !hit;
    }
  }
  return hit;
}

/**
 * How much of one pixel the letter covers, from 0 to 1. The arms of a K are
 * slanted, so a pixel on an edge is part letter and part square: this takes
 * SAMPLES by SAMPLES points inside the pixel and counts the ones that land
 * in the letter. The stem's edges fall on whole pixels, so they come back 0
 * or 1 and stay sharp.
 */
const SAMPLES = 8;

function coverage(s, x, y) {
  const step = GRID / s / SAMPLES;
  const left = (x * GRID) / s;
  const top = (y * GRID) / s;
  let n = 0;
  for (let i = 0; i < SAMPLES; i++) {
    for (let j = 0; j < SAMPLES; j++) {
      if (inside(left + (i + 0.5) * step, top + (j + 0.5) * step)) n++;
    }
  }
  return n / (SAMPLES * SAMPLES);
}

/** The colour of one pixel: orange and black, by the share covered. */
function shade(s, x, y) {
  const c = coverage(s, x, y);
  return ORANGE.map((v, i) => Math.round(BLACK[i] + (v - BLACK[i]) * c));
}

/* ---- The SVG, which is the icon every modern browser takes ---- */

function svg() {
  const points = K.map(([x, y]) => `${x},${y}`).join(" ");
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${GRID} ${GRID}">`,
    `  <rect width="${GRID}" height="${GRID}" fill="${hex(BLACK)}"/>`,
    `  <polygon points="${points}" fill="${hex(ORANGE)}"/>`,
    `</svg>`,
    ``,
  ].join("\n");
}

/* ---- PNG, for the Apple touch icon ---- */

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});

function crc32(buf) {
  let c = 0xffffffff;
  for (const byte of buf) c = crcTable[(c ^ byte) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function chunk(type, body) {
  const head = Buffer.alloc(8);
  head.writeUInt32BE(body.length, 0);
  head.write(type, 4, "ascii");
  const tail = Buffer.alloc(4);
  tail.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), body])), 0);
  return Buffer.concat([head, body, tail]);
}

/** A square PNG, 8 bits a channel, no alpha: the square behind is solid. */
function png(s) {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(s, 0);
  head.writeUInt32BE(s, 4);
  head[8] = 8; // bits a channel
  head[9] = 2; // colour, no alpha
  const raw = Buffer.alloc(s * (1 + s * 3));
  for (let y = 0; y < s; y++) {
    let at = y * (1 + s * 3) + 1; // the row's filter byte stays 0
    for (let x = 0; x < s; x++) {
      const [r, g, b] = shade(s, x, y);
      raw[at++] = r;
      raw[at++] = g;
      raw[at++] = b;
    }
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", head),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

/* ---- ICO, for /favicon.ico ---- */

/**
 * One square of an ICO, as a bitmap: 32 bits a pixel, bottom row first, with
 * the old mask after it. Every size here is a bitmap rather than a PNG,
 * because a bitmap is what every reader of an .ico understands.
 */
function bitmap(s) {
  const maskRow = Math.ceil(s / 8 / 4) * 4;
  const head = Buffer.alloc(40);
  head.writeUInt32LE(40, 0);
  head.writeInt32LE(s, 4);
  head.writeInt32LE(s * 2, 8); // the square and its mask, stacked
  head.writeUInt16LE(1, 12);
  head.writeUInt16LE(32, 14);
  const pixels = Buffer.alloc(s * s * 4);
  for (let y = 0; y < s; y++) {
    let at = (s - 1 - y) * s * 4;
    for (let x = 0; x < s; x++) {
      const [r, g, b] = shade(s, x, y);
      pixels[at++] = b;
      pixels[at++] = g;
      pixels[at++] = r;
      pixels[at++] = 0xff;
    }
  }
  return Buffer.concat([head, pixels, Buffer.alloc(s * maskRow)]);
}

function ico(sizes) {
  const squares = sizes.map(bitmap);
  const head = Buffer.alloc(6);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2); // an icon, not a pointer
  head.writeUInt16LE(sizes.length, 4);
  let at = 6 + sizes.length * 16;
  const entries = sizes.map((s, i) => {
    const entry = Buffer.alloc(16);
    entry[0] = s;
    entry[1] = s;
    entry.writeUInt16LE(1, 4);
    entry.writeUInt16LE(32, 6);
    entry.writeUInt32LE(squares[i].length, 8);
    entry.writeUInt32LE(at, 12);
    at += squares[i].length;
    return entry;
  });
  return Buffer.concat([head, ...entries, ...squares]);
}

/* ---- Write them ---- */

const made = [
  ["src/app/icon.svg", Buffer.from(svg(), "utf8")],
  ["src/app/favicon.ico", ico([16, 32, 48])],
  ["src/app/apple-icon.png", png(180)],
];

for (const [path, data] of made) {
  writeFileSync(new URL(`../${path}`, import.meta.url), data);
  console.log(`${path}  ${data.length} bytes`);
}
