import { about } from "@/content";
import type { AboutScene, Span } from "@/content";
import {
  DIM,
  INK,
  LOW,
  MID,
  box,
  cap,
  caret,
  clamp,
  rect,
  seg,
  text,
} from "@/components/stage/paint";
import type { Pen, Pt, Quad, Scene } from "@/components/stage/paint";

/** Every word and number in these drawings lives in the content, not here. */
const words = about.drawings;

/* ---- The photo, four ways ---- */

/**
 * The real photo in the page. The canvas draws the same file, so nothing
 * is loaded twice; the page's own stylesheet takes the one in the page
 * out of sight as soon as this has it.
 */
let img: HTMLImageElement | null = null;
function photo() {
  if (img?.isConnected) return img;
  /* A fresh one, on a page opened again: the layers are made over. */
  img = document.querySelector<HTMLImageElement>("[data-photo]");
  made = "";
  return img;
}

/**
 * The photo whole, in pixels, in numbers and in bits. The photo and its
 * pixels are in colour; the numbers and the bits are grey.
 *
 * All four are drawn once for a given box and then only copied, because
 * reading the photo back a cell at a time is far too slow for a frame.
 */
let layers: HTMLCanvasElement[] | null = null;
let made = "";

function makeLayers(p: Pen) {
  const el = photo();
  if (!el) return;
  const { s: S, d, wide } = p;
  /* The file the browser picked is part of the key: crossing the width
     where the phone's own copy takes over hands the canvas a different
     picture, and the layers are made again from that one. */
  const key = [S.x, S.y, S.w, S.h, d, wide, el.currentSrc, el.naturalWidth].join(
    " ",
  );
  if (key === made || !el.complete) return;
  /* Loaded or not coming: either way the one in the page can go now. */
  made = key;
  el.dataset.drawn = "";
  layers = null;
  const w = S.w;
  const h = S.h;
  const iw = el.naturalWidth;
  const ih = el.naturalHeight;
  if (!iw || !ih || w < 8 || h < 8) return;

  /* The part of the photo the box shows, as the page's own CSS crops it. */
  const z = Math.max(w / iw, h / ih);
  const sw = w / z;
  const sh = h / z;
  const sx = (iw - sw) / 2;
  const sy = (ih - sh) * 0.4;

  /* One layer, at the screen's own pixels: a photo drawn at anything less
     is a soft photo. */
  const make = (f: (g: CanvasRenderingContext2D) => void) => {
    const e = document.createElement("canvas");
    e.width = Math.round(w * d);
    e.height = Math.round(h * d);
    const g = e.getContext("2d");
    if (g) {
      g.scale(d, d);
      f(g);
    }
    return e;
  };

  /* The photo's average colour in each cell of a grid of any size, and
     how light that is, 0 to 255. */
  const grid = (cols: number, rows: number) => {
    const m = 8;
    const out = new Float32Array(cols * rows * 3);
    const e = document.createElement("canvas");
    e.width = cols * m;
    e.height = rows * m;
    const g = e.getContext("2d", { willReadFrequently: true });
    if (g) {
      g.drawImage(el, sx, sy, sw, sh, 0, 0, cols * m, rows * m);
      const dat = g.getImageData(0, 0, cols * m, rows * m).data;
      for (let y = 0; y < rows * m; y++)
        for (let x = 0; x < cols * m; x++) {
          const o = (Math.floor(y / m) * cols + Math.floor(x / m)) * 3;
          const q = (y * cols * m + x) * 4;
          for (let i = 0; i < 3; i++) out[o + i] += dat[q + i] / (m * m);
        }
    }
    const rgb = (x: number, y: number) => {
      const o = (y * cols + x) * 3;
      return [out[o], out[o + 1], out[o + 2]] as const;
    };
    const at = (x: number, y: number) => {
      const [r, g2, b] = rgb(x, y);
      return Math.round(r * 0.299 + g2 * 0.587 + b * 0.114);
    };
    return { at, rgb };
  };

  const grey = (v: number) => {
    const u = Math.round(v);
    return `rgb(${u},${u},${u})`;
  };
  const type = (g: CanvasRenderingContext2D, n: number) => {
    g.font = `600 ${n}px ui-monospace,Menlo,Consolas,monospace`;
    g.textAlign = "center";
    g.textBaseline = "middle";
  };
  /* Black type on black reads as nothing, so the darkest cells are lifted
     off the background before anything is written. */
  const lift = (v: number) => 24 + clamp((v - 14) / 216) * 231;

  const whole = make((g) => {
    g.imageSmoothingQuality = "high";
    g.drawImage(el, sx, sy, sw, sh, 0, 0, w, h);
  });

  const pixels = make((g) => {
    const cols = wide ? 48 : 36;
    const u = w / cols;
    const rows = Math.ceil(h / u);
    const { rgb } = grid(cols, rows);
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        g.fillStyle = `rgb(${rgb(x, y).map(Math.round)})`;
        g.fillRect(x * u, y * u, u - 1, u - 1);
      }
  });

  const numbers = make((g) => {
    const n = wide ? 11 : 8;
    const cols = Math.max(1, Math.floor(w / (n * 2.3)));
    const rows = Math.max(1, Math.floor(h / (n * 1.12)));
    const a = w / cols;
    const b = h / rows;
    const { at } = grid(cols, rows);
    type(g, n);
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        const v = at(x, y);
        g.fillStyle = grey(lift(v));
        g.fillText(String(v), (x + 0.5) * a, (y + 0.5) * b);
      }
  });

  /* Every eight digits across are one brightness value; each digit is lit
     by the photo behind it. */
  const bits = make((g) => {
    const n = wide ? 10 : 7.5;
    const cols = Math.max(8, Math.floor(w / (n * 0.68) / 8) * 8);
    const rows = Math.max(1, Math.floor(h / (n * 1.02)));
    const a = w / cols;
    const b = h / rows;
    const { at } = grid(cols, rows);
    const byte = grid(cols / 8, rows).at;
    type(g, n);
    for (let y = 0; y < rows; y++)
      for (let x = 0; x < cols; x++) {
        g.fillStyle = grey(lift(at(x, y)));
        g.fillText(
          String((byte(x >> 3, y) >> (7 - (x % 8))) & 1),
          (x + 0.5) * a,
          (y + 0.5) * b,
        );
      }
  });

  layers = [whole, pixels, numbers, bits];
}

/**
 * A slice of one layer, from u to v across the box. It is copied one
 * screen pixel to one, and split at a whole pixel, so the two layers meet
 * without a seam and neither of them is resampled.
 */
function part(p: Pen, l: number, u: number, v: number) {
  if (!layers || v <= u) return;
  const e = layers[l];
  const a = Math.round(u * e.width);
  const b = Math.round(v * e.width);
  if (b > a)
    p.c.drawImage(
      e,
      a,
      0,
      b - a,
      e.height,
      p.s.x + a / p.d,
      p.s.y,
      (b - a) / p.d,
      e.height / p.d,
    );
}

/**
 * The cursor crosses the photo and leaves the next layer down behind it.
 * It goes right, then back left, then right, so it never has to jump.
 */
const names = ["", words.layers.pixels, words.layers.numbers, words.layers.bits];

function dive(p: Pen, n: number, t: number): Quad {
  const S = p.s;
  makeLayers(p);
  const k = p.calm ? 0.5 : seg(t, 0.06, 0.56);
  const back = n === 2;
  const u = back ? 1 - k : k;
  const th = Math.max(5, S.w * 0.013);
  if (back) {
    part(p, n - 1, 0, u);
    part(p, n, u, 1);
  } else {
    part(p, n, 0, u);
    part(p, n - 1, u, 1);
  }
  cap(p, names[n]);
  return box(
    S.x + u * S.w - th * u,
    S.y - (p.wide ? 10 : 5),
    th,
    S.h + (p.wide ? 20 : 10),
  );
}

/** The photo as it is, with the cursor where it stands in the words. */
const still: Scene = (p, t, now, dt) => {
  makeLayers(p);
  part(p, 0, 0, 1);
  return caret(p, t, now, dt);
};

/* ---- The years ---- */

/** Where a month falls on the timeline, counting from the first year. */
const at = (s: Span, end: boolean) =>
  (end ? s.to.year : s.from.year) -
  words.years.first +
  ((end ? s.to.month : s.from.month - 1) / 12);

/** Three spans across eight years. The cursor is the one still to come. */
const years: Scene = (p) => {
  const S = p.s;
  const Y = words.years;
  const n = p.wide ? 17 : 13;
  const cw = S.w / Y.span;
  const y0 = S.y + n * 2.4;
  const h = (S.h - n * 2.4) / Y.bars.length;
  const b = h * 0.62;
  const f = Math.min(38, S.w * 0.05);
  const labels: (() => void)[] = [];

  for (let i = 0; i < Y.span; i++) {
    rect(p, S.x + i * cw, y0 - n * 0.6, 1, S.h - n * 1.8, LOW);
    const year = Y.first + i;
    text(
      p,
      p.wide ? String(year) : "\u2019" + (year % 100),
      S.x + i * cw + 6,
      S.y + n,
      n,
      DIM,
    );
  }

  /* The last of them is the one the cursor becomes, so it is the only one
     with no bar of its own drawn under it. */
  const fills = [INK, MID, null];
  const inks = ["#111", INK, "#000"];
  let q: Quad | null = null;

  Y.bars.forEach((bar, i) => {
    const a = at(bar, false);
    const z = at(bar, true);
    const y = y0 + h * i + (h - b) / 2;
    const fill = fills[i];
    if (fill) rect(p, S.x + a * cw, y, (z - a) * cw, b, fill);
    /* The names are written over the bars, the cursor's own included. */
    labels.push(() =>
      text(
        p,
        bar.label,
        S.x + (bar.after ? z : a) * cw + f * 0.4,
        y + b / 2 + f * 0.35,
        f,
        inks[i],
      ),
    );
    if (!fill) q = box(S.x + a * cw, y, (z - a) * cw, b);
  });

  p.over = () => labels.forEach((f2) => f2());
  return q ?? box(S.x, S.y, 0, 0);
};

/* ---- The crowd ---- */

/**
 * The people at E-Summit, in rings around the stage: the widest spacing
 * that still fits them all into the box. Worked out once for a box, like
 * the photo's layers, and then only read.
 */
let places: Pt[] = [];
let apart = 1;
let ringed = "";

function makeCrowd(p: Pen) {
  const S = p.s;
  const key = [S.x, S.y, S.w, S.h].join(" ");
  if (key === ringed) return;
  ringed = key;
  const cx = S.x + S.w / 2;
  const b = S.y + S.h;
  const fill = (gap: number) => {
    const out: Pt[] = [];
    for (let r = S.w * 0.2; r < S.w + S.h; r += gap) {
      const n = Math.floor((Math.PI * r) / gap);
      for (let i = 0; i <= n; i++) {
        const a = (Math.PI * i) / n;
        const x = cx - Math.cos(a) * r;
        const y = b - Math.sin(a) * r;
        if (x >= S.x && x <= S.x + S.w && y >= S.y) out.push([x, y]);
      }
    }
    return out;
  };
  let lo = 1;
  let hi = 20;
  for (let i = 0; i < 18; i++) {
    const m = (lo + hi) / 2;
    if (fill(m).length >= words.crowd.many) lo = m;
    else hi = m;
  }
  apart = lo;
  places = fill(lo);
}

/** The crowd filling up from the stage. The cursor is the stage. */
const crowd: Scene = (p, t) => {
  const { c, s: S } = p;
  makeCrowd(p);
  const k = p.calm ? 1 : seg(t, 0.02, 0.5);
  const z = apart * 0.6;
  const n = Math.min(places.length, Math.floor(words.crowd.many * k));
  const w = S.w * 0.3;
  const h = Math.max(9, S.h * 0.04);
  c.fillStyle = "#c9c9c5";
  for (let i = 0; i < n; i++)
    c.fillRect(places[i][0] - z / 2, places[i][1] - z / 2, z, z);
  cap(p, words.crowd.caption);
  return box(S.x + (S.w - w) / 2, S.y + S.h - h, w, h);
};

/* ---- The ridge ---- */

/** A hill: where it stands, how high it is, and how wide. */
type Hill = readonly [number, number, number];

const height = (x: number, hills: readonly Hill[]) => {
  let y = 0;
  for (const [u, h, w] of hills) y = Math.max(y, h * (1 - Math.abs(x - u) / w));
  return y;
};

const FAR: readonly Hill[] = [
  [0.2, 0.74, 0.42],
  [0.52, 0.95, 0.4],
  [0.86, 0.7, 0.4],
];
const NEAR: readonly Hill[] = [
  [0.05, 0.42, 0.36],
  [0.4, 0.6, 0.38],
  [0.72, 0.44, 0.34],
  [1.04, 0.66, 0.4],
];

/** A ridge to ride along. The cursor is the rider, lying on the slope. */
const ridge: Scene = (p, t) => {
  const { c, s: S } = p;
  const b = S.y + S.h;
  const k = p.calm ? 0.4 : 0.06 + 0.86 * seg(t, 0, 0.8);
  const shape = (hills: readonly Hill[], fill: string) => {
    c.beginPath();
    c.moveTo(S.x, b);
    for (let i = 0; i <= 160; i++)
      c.lineTo(S.x + (S.w * i) / 160, b - S.h * height(i / 160, hills));
    c.lineTo(S.x + S.w, b);
    c.closePath();
    c.fillStyle = fill;
    c.fill();
  };
  shape(FAR, LOW);
  shape(NEAR, "#e9e9e6");

  /* Along the near ridge, and lying along its slope. */
  const Y = (x: number) => b - S.h * height(x, NEAR);
  const l = S.w * 0.045;
  const step = 0.02;
  const dx = S.w * step * 2;
  const dy = Y(k + step) - Y(k - step);
  const r = Math.hypot(dx, dy);
  const ux = dx / r;
  const uy = dy / r;
  const th = Math.max(7, S.w * 0.016);
  const x = S.x + S.w * k;
  const y = (Y(k + step) + Y(k - step)) / 2 - 1;
  cap(p, words.ridge.caption);
  return [
    [x - ux * l + uy * th, y - uy * l - ux * th],
    [x + ux * l + uy * th, y + uy * l - ux * th],
    [x + ux * l, y + uy * l],
    [x - ux * l, y - uy * l],
  ];
};

/** Every drawing, by name. A step says which one belongs to it. */
export const scenes: Record<AboutScene, Scene> = {
  photo: still,
  pixels: (p, t) => dive(p, 1, t),
  numbers: (p, t) => dive(p, 2, t),
  bits: (p, t) => dive(p, 3, t),
  years,
  crowd,
  ridge,
  end: still,
};
