/**
 * The drawings only the work page has: a phone, a comic page of my own, and
 * a turning ball of points. The shapes and the words they are built from are
 * the shared kit in src/components/stage/paint.ts.
 */

import { MID, bar, box, dot, mix, poly, round } from "@/components/stage/paint";
import type { Box, Pen, Pt, Quad } from "@/components/stage/paint";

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
