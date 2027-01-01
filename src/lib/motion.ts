/**
 * The motion the site makes in code rather than in CSS: how long each move
 * takes, and the eased rectangle the cursor opens into. The film on the home
 * page and the colour a typed page grows out of share every line of this, so
 * both open in exactly the same way. The numbers are the reference's own.
 *
 * Reduced motion is not read here: it belongs to the moment of each move, so
 * every caller checks it for itself.
 */

/** How long the cursor takes to grow into the whole window, in ms. */
export const GROW = 420;

/** How long the colour takes to fade away once the new page is there, in ms. */
export const GONE = 280;

/** How long a page takes to come up from black on every other move, in ms. */
export const SOFT = 250;

/** How long the colour waits for a slow page before it goes anyway, in ms. */
export const LATE = 5000;

/** Left, top, right, bottom, in pixels, inside the box that holds it. */
export type Rect = [number, number, number, number];

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const io = (t: number) =>
  t < 0.5 ? 8 * t ** 4 : 1 - Math.pow(-2 * t + 2, 4) / 2;
export const seg = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const rgb = (a: readonly number[], b: readonly number[], t: number) =>
  `rgb(${a.map((v, i) => Math.round(mix(v, b[i], t))).join()})`;

/**
 * Opening: taller first, then wider. Closing: narrower first, then shorter.
 * A wide, flat target goes the other way round.
 */
export function between(
  from: Rect,
  to: Rect,
  t: number,
  opening: boolean,
): Rect {
  const slim = opening ? from : to;
  const wide = slim[2] - slim[0] > (slim[3] - slim[1]) * 1.6;
  let first = io(seg(t, 0, 0.62));
  let second = io(seg(t, 0.3, 1));
  if (!opening) [first, second] = [second, first];
  const y = wide ? second : first;
  const x = wide ? first : second;
  return [
    mix(from[0], to[0], x),
    mix(from[1], to[1], y),
    mix(from[2], to[2], x),
    mix(from[3], to[3], y),
  ];
}
