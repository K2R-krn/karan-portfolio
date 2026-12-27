/**
 * The drawing kit for the work page, ported from the approved draft: the
 * few shapes every scene is made of, and nothing else.
 *
 * Lengths are CSS pixels measured from the top left of the window, because
 * the canvas is fixed over it. A quad is four corners, always in the same
 * order, so the cursor can be carried from any shape to any other.
 */

export type Pt = [number, number];

/** Four corners: top left, top right, bottom right, bottom left. */
export type Quad = [Pt, Pt, Pt, Pt];

/** The box a drawing has to itself. */
export type Box = { x: number; y: number; w: number; h: number };

export const ORANGE = "#ff5a1f";
export const LOW = "#262625";
export const MID = "#565652";
export const INK = "#f4f4f2";
export const DIM = "#9b9b97";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const io = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/** Everything a scene draws with, and everything it needs to know. */
export type Pen = {
  readonly c: CanvasRenderingContext2D;
  /** The box this drawing has to itself. */
  s: Box;
  /** True where the screen is wide enough to set the drawing beside the words. */
  wide: boolean;
  /** The mouse, in window coordinates, or null until it has moved. */
  mouse: Pt | null;
  /** True when the visitor has asked for less movement. */
  calm: boolean;
  /** The font family the page is set in, read from the page itself. */
  family: string;
  /** How far the engine inside the rotated phone has turned. */
  spun: number;
  /** The step the scene being drawn belongs to. */
  el: HTMLElement;
  /** A scene sets this to draw one thing over the cursor, after it. */
  over: (() => void) | null;
  /** The stage clears that before each scene draws. */
  clear(): void;
};

/* ---- Shapes ---- */

export const box = (x: number, y: number, w: number, h: number): Quad => [
  [x, y],
  [x + w, y],
  [x + w, y + h],
  [x, y + h],
];

export function poly(
  p: Pen,
  q: readonly Pt[],
  fill?: string | null,
  stroke?: string | null,
  lw = 2,
) {
  const { c } = p;
  c.beginPath();
  q.forEach((v, i) => (i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])));
  c.closePath();
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.stroke();
  }
}

export function rect(
  p: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  f: string,
) {
  p.c.fillStyle = f;
  p.c.fillRect(x, y, w, h);
}

export function round(
  p: Pen,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
  fill?: string | null,
  stroke?: string | null,
  lw = 2,
) {
  const { c } = p;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = lw;
    c.stroke();
  }
}

export function dot(p: Pen, x: number, y: number, r: number, f: string) {
  const { c } = p;
  c.beginPath();
  c.arc(x, y, r, 0, 7);
  c.fillStyle = f;
  c.fill();
}

export function line(p: Pen, q: readonly Pt[], col: string, lw: number) {
  const { c } = p;
  c.beginPath();
  q.forEach((v, i) => (i ? c.lineTo(v[0], v[1]) : c.moveTo(v[0], v[1])));
  c.strokeStyle = col;
  c.lineWidth = lw;
  c.lineJoin = "round";
  c.lineCap = "butt";
  c.stroke();
}

/** A thick line, as four corners, so the cursor can become it. */
export function bar(a: Pt, b: Pt, th: number): Quad {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const l = Math.hypot(dx, dy) || 1;
  const nx = ((-dy / l) * th) / 2;
  const ny = ((dx / l) * th) / 2;
  return [
    [a[0] - nx, a[1] - ny],
    [b[0] - nx, b[1] - ny],
    [b[0] + nx, b[1] + ny],
    [a[0] + nx, a[1] + ny],
  ];
}

/** The box a text cursor in the page is standing in, for the two ends. */
export function quadOf(el: Element): Quad {
  const r = el.getBoundingClientRect();
  return box(r.left, r.top, r.width, r.height);
}

/* ---- Words on the canvas ---- */

/**
 * Sets the face the next words are drawn in. The family is the one
 * next/font made, read from the page, so the canvas and the page agree.
 */
export function face(p: Pen, size: number, weight = 500) {
  p.c.font = `${weight} ${size}px ${p.family}`;
  p.c.letterSpacing = (size > 30 ? -0.05 * size : -0.01 * size) + "px";
}

export function text(
  p: Pen,
  s: string,
  x: number,
  y: number,
  size: number,
  col = INK,
  align: CanvasTextAlign = "left",
  weight = 500,
) {
  face(p, size, weight);
  p.c.textAlign = align;
  p.c.fillStyle = col;
  p.c.fillText(s, x, y);
}

/** The grey words under a drawing, at its bottom right corner. */
export function cap(p: Pen, s: string) {
  text(
    p,
    s,
    p.s.x + p.s.w,
    p.s.y + p.s.h + (p.wide ? 26 : 18),
    p.wide ? 15 : 13,
    DIM,
    "right",
    450,
  );
}

/** The size the small writing inside a drawing takes. */
export const small = (p: Pen) => (p.wide ? 17 : 13);

/* ---- The bigger pieces ---- */

/** A phone in the middle of the stage. Returns its screen. */
export function phone(p: Pen): Box {
  const s = p.s;
  const h = Math.min(s.h, s.w * 1.7);
  const w = h * 0.49;
  const x = s.x + (s.w - w) / 2;
  const y = s.y + (s.h - h) / 2;
  const b = h * 0.016;
  round(p, x, y, w, h, h * 0.065, "#111", MID, 2);
  round(p, x + b, y + b, w - b * 2, h - b * 2, h * 0.05, "#1b1b1a");
  round(p, x + w * 0.37, y + b * 2, w * 0.26, h * 0.022, h * 0.011, "#000");
  return { x: x + b, y: y + b, w: w - b * 2, h: h - b * 2 };
}

/** A comic page of my own, drawn through any four corners. */
export function page(p: Pen, q: Quad) {
  const m = (u: number, v: number): Pt => [
    mix(mix(q[0][0], q[1][0], u), mix(q[3][0], q[2][0], u), v),
    mix(mix(q[0][1], q[1][1], u), mix(q[3][1], q[2][1], u), v),
  ];
  const f = (pts: readonly Pt[], col: string) =>
    poly(
      p,
      pts.map((v) => m(v[0], v[1])),
      col,
    );
  const r = (x: number, y: number, w: number, h: number, col: string) =>
    f(box(x, y, w, h), col);
  const round8 = (x: number, y: number, rx: number, ry: number, col: string) =>
    f(
      Array.from(
        { length: 28 },
        (_, i): Pt => [
          x + rx * Math.cos((i / 28) * 6.283),
          y + ry * Math.sin((i / 28) * 6.283),
        ],
      ),
      col,
    );
  f(box(0, 0, 1, 1), "#e9e9e6");
  r(0.06, 0.05, 0.88, 0.36, "#3a3a38");
  round8(0.72, 0.17, 0.11, 0.075, "#e9e9e6");
  f(
    [
      [0.06, 0.41],
      [0.06, 0.31],
      [0.24, 0.2],
      [0.4, 0.31],
      [0.55, 0.25],
      [0.78, 0.41],
    ],
    "#111",
  );
  r(0.06, 0.45, 0.42, 0.24, "#b9b9b5");
  round8(0.27, 0.55, 0.15, 0.06, "#fff");
  f(
    [
      [0.2, 0.59],
      [0.29, 0.59],
      [0.18, 0.65],
    ],
    "#fff",
  );
  r(0.18, 0.542, 0.18, 0.012, "#3a3a38");
  r(0.52, 0.45, 0.42, 0.24, "#111");
  f(
    [
      [0.56, 0.69],
      [0.73, 0.48],
      [0.9, 0.69],
    ],
    "#8a8a86",
  );
  r(0.06, 0.73, 0.88, 0.22, "#8a8a86");
  f(
    [
      [0.06, 0.95],
      [0.3, 0.76],
      [0.44, 0.95],
    ],
    "#e9e9e6",
  );
  f(
    [
      [0.36, 0.95],
      [0.62, 0.79],
      [0.94, 0.95],
    ],
    "#3a3a38",
  );
}

/** Points spread evenly over a ball, so it can be turned like a globe. */
const grains: readonly [number, number, number][] = Array.from(
  { length: 230 },
  (_, i) => {
    const y = 1 - (2 * (i + 0.5)) / 230;
    const a = i * 2.39996;
    return [
      Math.sqrt(1 - y * y) * Math.cos(a),
      y,
      Math.sqrt(1 - y * y) * Math.sin(a),
    ];
  },
);

export function globe(p: Pen, x: number, y: number, r: number, a: number) {
  for (const [d, e, f] of grains) {
    const X = d * Math.cos(a) - f * Math.sin(a);
    const Z = d * Math.sin(a) + f * Math.cos(a);
    const k = 1 + 0.13 * Math.sin(a * 2.4 + e * 5);
    const s = (Z + 1.6) / 2.6;
    dot(
      p,
      x + X * r * k,
      y + e * r * k,
      r * 0.028 * s + 0.6,
      `rgba(244,244,242,${(0.18 + 0.8 * s * s).toFixed(2)})`,
    );
  }
}

/** A bar through a point, turned by an angle: the engine's own hand. */
export const spin = (
  x: number,
  y: number,
  len: number,
  th: number,
  a: number,
): Quad =>
  bar(
    [x - (Math.sin(a) * len) / 2, y - (Math.cos(a) * len) / 2],
    [x + (Math.sin(a) * len) / 2, y + (Math.cos(a) * len) / 2],
    th,
  );
