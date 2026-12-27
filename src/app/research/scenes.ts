import { research } from "@/content";
import type { ResearchScene } from "@/content";
import {
  DIM,
  INK,
  LOW,
  MID,
  box,
  cap,
  caret,
  clamp,
  face,
  hash,
  io,
  line,
  mix,
  rect,
  seg,
  small,
  text,
} from "@/components/stage/paint";
import type { Pt, Quad, Scene } from "@/components/stage/paint";

/** Every word and number in these drawings lives in the content, not here. */
const words = research.drawings;

/**
 * How many rows of dots, and how far apart, fit n dots into a box w by h.
 * The dots stay square, so the rows come out of the shape of the box.
 */
const pack = (n: number, w: number, h: number) => {
  const rows = Math.max(1, Math.round(Math.sqrt((n * h) / w)));
  const cols = Math.ceil(n / rows);
  return { rows, cols, px: w / cols, py: h / rows };
};

/**
 * Every intensive care stay, worked out once: where it starts, where it
 * lands after the sort, and when it sets off. The drawing redraws all of
 * them every frame, so none of this is done in a frame.
 */
const stays = (() => {
  const { total: N, back: BACK } = words.stays;
  /* Shuffled by hash, so the ones that came back start spread about. */
  const order = Array.from({ length: N }, (_, i) => i).sort(
    (a, b) => hash(a) - hash(b),
  );
  const all = Array.from({ length: N }, (_, i) => ({
    i,
    back: false,
    slot: 0,
    d: 0,
  }));
  order.forEach((i, r) => (all[i].back = r < BACK));
  let a = 0;
  let b = BACK;
  for (const s of all) {
    s.slot = s.back ? a++ : b++;
    s.d = hash(s.i + 0.5) * 0.45;
  }
  return all;
})();

/**
 * A screen of numbers, with a few phrases from a note surfacing in them:
 * the two halves of a record, before either has been read. It is only
 * decoration, so every word of it is in the page as well.
 */
const numbers: Scene = (p, t, now, dt) => {
  const { c } = p;
  const q = caret(p, t, now, dt);
  const a = c.globalAlpha;
  const n = p.wide ? 21 : 15;
  const cw = n * 3.7;
  const rh = n * 1.75;
  const x0 = p.wide ? p.pad : 16;
  const y0 = p.wide ? 92 : 76;
  /* The numbers stop above the one big word. */
  const h1 = p.el.querySelector("h1");
  const end = (h1 ? h1.getBoundingClientRect().top + scrollY : 0) - n * 1.4;
  const cols = Math.max(1, Math.floor((p.win.w - x0 * 2 + n) / cw));
  const rows = Math.max(0, Math.floor((end - y0) / rh));
  /* Gone by the time the first screen has been left behind. */
  c.globalAlpha = a * clamp(1 - scrollY / (p.win.h * 0.45));
  const gap = (p.win.w - x0 * 2) / cols;

  for (let r = 0; r < rows; r++)
    for (let k = 0; k < cols; k++) {
      const i = r * cols + k;
      /* Each one changes on its own, a few seconds apart. */
      const s = p.calm ? 0 : Math.floor(now / 2600 + hash(i) * 9);
      const v = hash(i * 3.1 + s * 17.7);
      const kind = i % 4;
      text(
        p,
        kind === 0
          ? (v * 9 + 0.4).toFixed(1)
          : kind === 1
            ? String(Math.floor(60 + v * 90))
            : kind === 2
              ? (v * 3).toFixed(2)
              : String(Math.floor(100 + v * 400)),
        x0 + k * gap,
        y0 + r * rh + n,
        n,
        "#3d3d3a",
      );
    }

  const at: readonly Pt[] = [
    [0.06, 0.2],
    [0.5, 0.55],
    [0.24, 0.86],
  ];
  words.numbers.hidden.forEach((s, i) => {
    if (rows < 3) return;
    const on = p.calm ? 1 : clamp(1.6 * Math.sin(now / 1500 + i * 2.1) + 0.9);
    if (!on) return;
    face(p, n);
    const w = c.measureText(s).width;
    const k = Math.min(
      Math.floor(at[i][0] * cols),
      Math.max(0, Math.floor(cols - w / gap - 0.15)),
    );
    const r = Math.min(rows - 1, Math.floor(at[i][1] * rows));
    const x = x0 + k * gap;
    const y = y0 + r * rh;
    const al = c.globalAlpha;
    c.globalAlpha = al * on;
    /* Black behind it, so it reads over the numbers it stands in. */
    rect(p, x - 4, y - 2, Math.ceil((w + n * 0.4) / gap) * gap, rh - 2, "#000");
    text(p, s, x, y + n, n, INK);
    c.globalAlpha = al;
  });

  c.globalAlpha = a;
  return q;
};

/** The thirty days a patient is counted for. The cursor is the day it is. */
const days: Scene = (p, t, now) => {
  const S = p.s;
  const span = words.days.span;
  const g = S.w * 0.014;
  const w = (S.w - g * 5) / 6;
  const h = (S.h - g * 4) / 5;
  const d = p.calm ? 11 : Math.floor(now / 420) % (span + 6);
  const day = Math.min(span - 1, d);
  const n = small(p) + (p.wide ? 4 : 1);
  const at = (i: number): Pt => [
    S.x + (i % 6) * (w + g),
    S.y + Math.floor(i / 6) * (h + g),
  ];

  for (let i = 0; i < span; i++) {
    const [x, y] = at(i);
    rect(p, x, y, w, h, i < day ? "#3a3a38" : "#191918");
    text(
      p,
      String(i + 1),
      x + n * 0.6,
      y + n * 1.35,
      n,
      i < day ? INK : "#8a8a86",
    );
  }

  const [x, y] = at(day);
  /* The day the cursor is standing on, written over it in black. */
  p.over = () => text(p, String(day + 1), x + n * 0.6, y + n * 1.35, n, "#000");
  cap(p, words.days.caption);
  return box(x, y, w, h);
};

/** One record in two halves: the numbers, and what somebody wrote. */
const record: Scene = (p) => {
  const { c, s: S } = p;
  const R = words.record;
  const n = p.wide ? Math.min(22, S.w * 0.034) : 13.5;
  const g = S.w * 0.04;
  const w = (S.w - g) / 2;
  const h = S.h;
  const x2 = S.x + w + g;
  const pd = n * 1.1;

  rect(p, S.x, S.y, w, h, "#191918");
  rect(p, x2, S.y, w, h, "#e9e9e6");
  text(p, R.numbersHead, S.x + pd, S.y + pd + n, n * 1.25, INK);
  text(p, R.noteHead, x2 + pd, S.y + pd + n, n * 1.25, "#111");

  const r = (h - n * 4.6) / R.rows.length;
  R.rows.forEach(([k, v], i) => {
    const y = S.y + n * 4 + r * i;
    rect(p, S.x + pd, y, w - pd * 2, 1, "#3a3a38");
    text(p, k, S.x + pd, y + r * 0.5 + n * 0.35, n, DIM);
    text(p, v, S.x + w - pd, y + r * 0.5 + n * 0.35, n, INK, "right");
  });

  const L = R.note;
  const lh = (h - n * 4.4) / L.length;
  let ym = 0;
  L.forEach((s, i) => {
    const y = S.y + n * 4 + lh * (i + 0.5) + n * 0.35;
    text(p, s, x2 + pd, y, n * 1.08, "#111");
    if (i === R.marked) ym = y;
  });

  /* The cursor is a highlighter over the one line that matters. */
  const mark = L[R.marked];
  face(p, n * 1.08);
  const tw = c.measureText(mark).width;
  const bh = Math.min(lh * 0.98, n * 1.75);
  p.over = () => text(p, mark, x2 + pd, ym, n * 1.08, "#000");
  cap(p, R.caption);
  return box(x2 + pd - n * 0.35, ym - n * 0.35 - bh / 2, tw + n * 0.7, bh);
};

/** Every stay, sorting itself into those who came back and those who did not. */
const sorting: Scene = (p, t) => {
  const { c, s: S } = p;
  const { total: N, back: BACK } = words.stays;
  const e = p.calm ? 1 : seg(t, 0.06, 0.5);
  const gap = S.w * 0.045;
  const P = pack(N, S.w - gap, S.h);
  const z = Math.min(P.px, P.py) * 0.62;
  const X = (j: number) => Math.floor(j / P.rows) * P.px;
  const Y = (j: number) => (j % P.rows) * P.py;
  const edge = Math.ceil(BACK / P.rows) * P.px;

  /* Those who came back are drawn last, so they sit over the rest. */
  for (const back of [false, true]) {
    c.fillStyle = back ? INK : MID;
    for (const s of stays) {
      if (s.back !== back) continue;
      const k = io(clamp((e - s.d) / 0.55));
      c.fillRect(
        S.x + mix(X(s.i), X(s.slot) + (back ? 0 : gap), k),
        S.y + mix(Y(s.i), Y(s.slot), k),
        z,
        z,
      );
    }
  }

  const k = io(e);
  const th = Math.max(4, S.w * 0.012);
  cap(p, e > 0.6 ? words.stays.sorted : words.stays.each);
  return box(
    S.x + mix(-th * 1.6, edge + gap / 2 - th / 2 - P.px * 0.2, k),
    S.y,
    th,
    S.h,
  );
};

/** The 768 numbers one note becomes, pressed down into 50. */
const squeeze: Scene = (p, t) => {
  const { c, s: S } = p;
  const { all: ALL, kept: KEPT } = words.squeeze;
  const k = p.calm ? 1 : io(seg(t, 0.12, 0.5));
  /* The block the 768 start in: 32 across by 24 down. */
  const across = 32;
  const down = 24;
  const u = Math.min(S.w / across, S.h / down);
  const gx = S.x + (S.w - u * across) / 2;
  const gy = S.y + (S.h - u * down) / 2;
  const bw = S.w / KEPT;
  /* The 50 they become, as bars: the first keeps the most. */
  const H = (j: number) => S.h * 0.96 * (j ? 0.52 * Math.pow(0.955, j) : 1);
  const b = S.y + S.h;
  /* How many of the 768 stack up in each of the 50 bars. */
  const each = Math.floor(ALL / KEPT);
  const extra = ALL % KEPT;

  for (let i = 0; i < ALL; i++) {
    const j = i % KEPT;
    const l = Math.floor(i / KEPT);
    const lv = j < extra ? each + 1 : each;
    const h = H(j) / lv;
    const v = Math.round(45 + hash(i) * 150 * (1 - k) + k * 105);
    c.fillStyle = `rgb(${v},${v},${v - 3})`;
    c.fillRect(
      mix(gx + (i % across) * u, S.x + j * bw, k),
      mix(gy + Math.floor(i / across) * u, b - (l + 1) * h, k),
      mix(u * 0.82, bw * 0.7, k),
      mix(u * 0.82, h + 0.6, k),
    );
  }

  cap(p, k > 0.5 ? words.squeeze.after : words.squeeze.before);
  /* The cursor is the rule over the block, then the tallest bar. */
  const A = box(gx, gy - u * 0.55, u * 31.82, Math.max(4, u * 0.3));
  const B = box(S.x, b - H(0), bw * 0.7, H(0));
  return A.map((q, i): Pt => [
    mix(q[0], B[i][0], k),
    mix(q[1], B[i][1], k),
  ]) as Quad;
};

/** The two halves joined, and the eighty small trees built on them. */
const trees: Scene = (p, t) => {
  const { c, s: S } = p;
  const many = words.trees.many;
  const k = p.calm ? 1 : io(seg(t, 0.04, 0.24));
  const n = small(p);
  const h = S.h * 0.34;
  const th = Math.max(5, S.w * 0.014);
  /* The gap between the halves closes until the cursor is the seam. */
  const g = mix(S.w * 0.16, th, k);
  const w = (S.w - S.w * 0.16) / 2;
  const m = S.x + S.w / 2;
  const xl = m - g / 2 - w;
  const xr = m + g / 2;

  rect(p, xl, S.y, w, h, LOW);
  rect(p, xr, S.y, w, h, "#e9e9e6");
  const f = p.wide ? Math.min(38, S.w * 0.056) : 21;
  text(p, words.trees.numbersHead, xl + f * 0.5, S.y + f * 1.25, f, INK);
  text(p, words.trees.wordsHead, xr + f * 0.5, S.y + f * 1.25, f, "#111");

  for (let r = 0; r < 3; r++) {
    for (let i = 0; i < 4; i++)
      text(
        p,
        String(Math.floor(10 + hash(r * 4 + i) * 89)),
        xl + f * 0.5 + (i * (w - f)) / 4,
        S.y + h * (0.56 + r * 0.16),
        n,
        DIM,
      );
    rect(
      p,
      xr + f * 0.5,
      S.y + h * (0.51 + r * 0.16),
      (w - f) * [0.92, 0.78, 0.55][r],
      Math.max(3, h * 0.035),
      "#8a8a86",
    );
  }

  const C = 16;
  const R = 5;
  const y0 = S.y + h + S.h * 0.1;
  const cw = S.w / C;
  const ch = (S.h * 0.56) / R;
  const made = p.calm ? many : Math.floor(many * seg(t, 0.24, 0.62));

  for (let i = 0; i < made; i++) {
    const x = S.x + ((i % C) + 0.5) * cw;
    const y = y0 + Math.floor(i / C) * ch;
    const a = cw * 0.3;
    const d = ch * 0.32;
    const s = Math.max(1.5, cw * 0.055);
    /* The newest tree is bright, until the last one is built. */
    const col = i === made - 1 && made < many ? INK : DIM;
    line(
      p,
      [
        [x - a, y + d * 2],
        [x - a * 0.55, y + d],
        [x, y],
        [x + a * 0.55, y + d],
        [x + a, y + d * 2],
      ],
      MID,
      1.3,
    );
    line(
      p,
      [
        [x - a * 0.55, y + d],
        [x - a * 0.15, y + d * 2],
      ],
      MID,
      1.3,
    );
    line(
      p,
      [
        [x + a * 0.55, y + d],
        [x + a * 0.15, y + d * 2],
      ],
      MID,
      1.3,
    );
    c.fillStyle = col;
    (
      [
        [0, 0],
        [-0.55, 1],
        [0.55, 1],
        [-1, 2],
        [-0.15, 2],
        [0.15, 2],
        [1, 2],
      ] as Pt[]
    ).forEach(([u, v]) =>
      c.fillRect(x + a * u - s, y + d * v - s, s * 2, s * 2),
    );
  }

  cap(p, words.trees.caption);
  return box(
    m - th / 2,
    S.y - (p.wide ? 10 : 5),
    th,
    h + (p.wide ? 20 : 10),
  );
};

/** The 942 patients who came back, and how many of them were found. */
const found: Scene = (p, t) => {
  const { c, s: S } = p;
  const F = words.found;
  const k = p.calm ? 1 : io(seg(t, 0.12, 0.46));
  const f = Math.min(S.w * 0.2, S.h * 0.25);
  const n = small(p);
  const y = S.y + f * 0.78 + n * 2.6;
  const h = S.y + S.h - y;
  const th = Math.max(4, S.w * 0.012);
  const gap = pack(F.total, S.w, h).px * 1.7 + th;
  const P = pack(F.total, S.w - gap, h);
  const lit = Math.round(mix(F.alone, F.both, k));
  const z = Math.min(P.px, P.py) * 0.66;
  const fc = lit / P.rows;

  text(
    p,
    Math.round(mix(F.fromPercent, F.toPercent, k)) + "%",
    S.x - f * 0.04,
    S.y + f * 0.74,
    f,
  );
  text(
    p,
    k < 0.5 ? F.aloneLabel : F.bothLabel,
    S.x,
    S.y + f * 0.78 + n * 1.5,
    n,
    DIM,
  );

  for (let i = 0; i < F.total; i++) {
    const q = Math.floor(i / P.rows);
    const on = i < lit;
    c.fillStyle = on ? INK : "#3a3a38";
    c.fillRect(
      S.x + q * P.px + gap * clamp(q - Math.floor(fc) + (on ? 0 : 1)),
      y + (i % P.rows) * P.py,
      z,
      z,
    );
  }

  cap(p, F.caption);
  return box(
    S.x +
      (Math.floor(fc) * P.px + z + Math.floor(fc) * P.px + gap) / 2 -
      th / 2,
    y,
    th,
    h,
  );
};

/** Four measures, each one grown from numbers alone to numbers and notes. */
const measures: Scene = (p, t) => {
  const S = p.s;
  const M = words.measures.rows;
  const k = p.calm ? 1 : io(seg(t, 0.05, 0.36));
  const n = small(p);
  const r = S.h / M.length;
  const bw = S.w - (p.wide ? 74 : 50);
  let q: Quad | null = null;

  M.forEach((row, i) => {
    /* A percentage to one place, or the ratio exactly as it is given. */
    const f = (v: number) =>
      row.as === "ratio" ? String(v) : +(v * 100).toFixed(1) + "%";
    const y = S.y + r * i;
    const h = (r - n * 2.9) / 2;
    const w = bw * mix(row.alone, row.both, k);
    text(p, row.line, S.x, y + n, n, INK);
    text(p, row.name, S.x + S.w, y + n, n, DIM, "right");

    rect(p, S.x, y + n * 1.6, bw * row.alone, h, MID);
    text(p, f(row.alone), S.x + bw * row.alone + 8, y + n * 1.6 + h / 2 + n * 0.35, n, DIM);

    const Y = y + n * 1.6 + h + 3;
    text(p, f(row.both), S.x + w + 8, Y + h / 2 + n * 0.35, n, INK);
    /* The first of the four is the one the cursor is. */
    if (i) rect(p, S.x, Y, w, h, INK);
    else q = box(S.x, Y, w, h);
  });

  cap(p, words.measures.caption);
  return q ?? box(S.x, S.y, 0, 0);
};

/** What the model leant on. The cursor underlines the notes. */
const clues: Scene = (p) => {
  const { c, s: S } = p;
  const L = words.clues.names;
  const f = Math.min(S.w * 0.145, S.h * 0.2);
  const lh = S.h / L.length;
  const mine = L.length - 1;
  L.forEach((s, i) =>
    text(p, s, S.x, S.y + lh * (i + 0.72), f, i === mine ? INK : MID),
  );

  face(p, f);
  const w = c.measureText(L[mine]).width;
  cap(p, words.clues.caption);
  return box(
    S.x,
    S.y + lh * (mine + 0.72) + f * 0.12,
    w,
    Math.max(5, f * 0.085),
  );
};

/** One hospital among the others. The cursor is its door. */
const hospital: Scene = (p) => {
  const { c, s: S } = p;
  const b = S.y + S.h * 0.94;
  const u = S.w / 20;
  const B: readonly [number, number, number][] = [
    [0, 3.2, 0.42],
    [3.6, 3.4, 0.6],
    [13, 3.4, 0.5],
    [16.8, 3.2, 0.66],
  ];
  c.lineWidth = 2;
  c.strokeStyle = "#4a4a46";
  B.forEach(([x, w, h]) =>
    c.strokeRect(S.x + x * u, b - S.h * h, w * u, S.h * h),
  );

  const x = S.x + u * 7.4;
  const w = u * 5.2;
  const h = S.h * 0.86;
  rect(p, x, b - h, w, h, "#e9e9e6");
  const s = w * 0.13;
  const cy = b - h + w * 0.3;
  rect(p, x + w / 2 - s / 2, cy - s * 1.5, s, s * 3, "#111");
  rect(p, x + w / 2 - s * 1.5, cy - s / 2, s * 3, s, "#111");

  const top = cy + s * 2.4;
  const dh = h * 0.2;
  const rows = 5;
  const rh = (b - dh - h * 0.05 - top) / rows;
  for (let r = 0; r < rows; r++)
    for (let i = 0; i < 4; i++)
      rect(p, x + w * (0.12 + i * 0.205), top + r * rh, w * 0.145, rh * 0.6, "#565652");

  rect(p, S.x, b, S.w, 2, "#4a4a46");
  cap(p, words.hospital.caption);
  return box(x + w * 0.38, b - dh, w * 0.24, dh);
};

/** Every drawing, by name. A step says which one belongs to it. */
export const scenes: Record<ResearchScene, Scene> = {
  caret,
  numbers,
  days,
  record,
  stays: sorting,
  squeeze,
  trees,
  found,
  measures,
  clues,
  hospital,
};
