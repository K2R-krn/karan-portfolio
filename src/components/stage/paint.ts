/**
 * The drawing kit the scrolled pages share, ported from the approved drafts:
 * the few shapes every scene is made of, and nothing else. A page's own
 * drawings live beside that page.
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

/**
 * The same number every time, between 0 and 1: the drawings that need a
 * scatter take it from here, so they look the same on every visit.
 */
export const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 11.7) * 43758.5453;
  return s - Math.floor(s);
};

/** Everything a scene draws with, and everything it needs to know. */
export type Pen = {
  readonly c: CanvasRenderingContext2D;
  /** The box this drawing has to itself. */
  s: Box;
  /** The window, in CSS pixels. The canvas covers it exactly. */
  win: { w: number; h: number };
  /** Screen pixels to one CSS pixel: what the canvas is scaled by. */
  d: number;
  /** The page's own left and right margin, the same as the words have. */
  pad: number;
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

/**
 * One drawing. It draws itself inside the pen's box and returns the four
 * corners the orange cursor takes, so the cursor is always a part of it.
 *
 * `t` is how far the step has been scrolled, 0 to 1; `now` is the frame's
 * time; `dt` is how long since the last frame.
 */
export type Scene = (p: Pen, t: number, now: number, dt: number) => Quad;

/**
 * The few things a page can ask the stage to do differently. Left out, each
 * one keeps the stage as /work and /research have it.
 */
export type StageOptions = {
  /**
   * Drawing names that share one picture. The cursor crosses from one of
   * them to another with no fade, because what is behind it does not change.
   */
  readonly shared?: readonly string[];
  /**
   * Keep the drawing, and the black panel it sits on, at the two ends of a
   * narrow page, where they are otherwise taken away.
   */
  readonly ends?: boolean;
  /** How far down a narrow screen the drawing starts, in CSS pixels. */
  readonly top?: number;
  /** Stay on the first step while the page is at the very top. */
  readonly holdFirst?: boolean;
  /** The most screen pixels to one CSS pixel the drawings are given. */
  readonly dense?: number;
  /**
   * Round the drawing's box to whole screen pixels. A photo drawn between
   * two of them goes soft.
   */
  readonly whole?: boolean;
  /**
   * Draw what a scene puts over the cursor while the step is still coming
   * in, fading with it, instead of only once it has arrived.
   */
  readonly overFade?: boolean;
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

/** The two ends of a page: the cursor is simply itself, where it stands. */
export const caret: Scene = (p) => {
  const el = p.el.querySelector("[data-caret]");
  return el ? quadOf(el) : box(0, 0, 0, 0);
};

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
