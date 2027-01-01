/**
 * The numbers the typing shares, wherever a visitor can type over a page's
 * big word: the name on the home page's first screen, and the 404 on the
 * page for a wrong address. Every word it can say lives in src/content.
 */

/** The keys that type. Everything else is left to the browser. */
export const TYPES = /^[\p{L}\p{N}.!?&+-]$/u;

/** The most letters a word can hold. */
export const LIMIT = 12;

/**
 * How long a visitor has to stop typing before the line admits it doesn't
 * know the word. Short words say nothing, so nothing flashes mid-word.
 */
export const GIVE_UP = 700;
export const GIVE_UP_FROM = 3;

/** One letter, while a page's own word types itself back. */
export const STEP = 95;

/** How long the cursor stays lit after a key, before it blinks again. */
export const LIT = 500;
