/**
 * Draws the site's icons: the orange text cursor, upright and centred on a
 * black square, with no letter and no rounded corners.
 *
 *   node scripts/icons.mjs
 *
 * It writes src/app/icon.svg, src/app/favicon.ico and src/app/apple-icon.png,
 * which are committed. Run it again after changing the geometry or either
 * colour below; nothing runs it during a build.
 *
 * The cursor is a little wider and a little shorter than the text cursor on
 * the pages, where it is 0.062em by 0.86em. At 16 pixels that shape would be
 * a hairline, so here it is an eighth of the square wide: two whole pixels at
 * 16, which is what "clear at 16px" takes. Every size below divides cleanly,
 * so the cursor lands on whole pixels and stays sharp.
 */

import { deflateSync } from "node:zlib";
import { writeFileSync } from "node:fs";

const BLACK = [0x00, 0x00, 0x00];
const ORANGE = [0xff, 0x5a, 0x1f];

/** The cursor's box on a square of side s, in pixels. */
function caret(s) {
  const width = Math.round(s / 8);
  const height = Math.round(s * 0.625);
  return {
    x: Math.round((s - width) / 2),
    y: Math.round((s - height) / 2),
    width,
    height,
  };
}

/** Is this pixel part of the cursor? */
function lit(s, x, y) {
  const c = caret(s);
  return x >= c.x && x < c.x + c.width && y >= c.y && y < c.y + c.height;
}

/* ---- The SVG, which is the icon every modern browser takes ---- */

function svg() {
  const s = 32;
  const c = caret(s);
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${s} ${s}" shape-rendering="crispEdges">`,
    `  <rect width="${s}" height="${s}" fill="#000000"/>`,
    `  <rect x="${c.x}" y="${c.y}" width="${c.width}" height="${c.height}" fill="#ff5a1f"/>`,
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

/** A square PNG, 8 bits a channel, no alpha: the square is opaque black. */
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
      const [r, g, b] = lit(s, x, y) ? ORANGE : BLACK;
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
      const [r, g, b] = lit(s, x, y) ? ORANGE : BLACK;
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
