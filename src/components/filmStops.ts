/**
 * The film's numbers, straight from reference/draft-4.html. The menu needs a
 * couple of them too, so they live here rather than inside the film.
 *
 * Scroll is measured in screens: T = how many screen heights of #film have
 * passed the top of the window.
 */

/** The first screen holds for this long before the cursor starts to open. */
export const A = 0.3;

/** Each project takes this many screens. */
export const LEN = 2.7;

/** Past this the film is over and the page is scrolling on to Before. */
export const END = 12;

/** Where the "Work" link lands: Benchwarden's name, full screen. */
export const WORK = A + 0.95;

/** Orange, blue, pink, green, then the off-white that leads out of the film. */
export const COL = [
  [255, 90, 31],
  [43, 60, 255],
  [255, 176, 208],
  [200, 230, 106],
  [244, 244, 242],
] as const;

/** The film reads the menu's links to tint them; both agree on these. */
export const filmId = "film";
export const menuId = "menu";
