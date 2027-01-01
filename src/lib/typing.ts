import type { Replies, TypedWord } from "@/content";
import type { Match } from "@/lib/match";

/**
 * The numbers and the small shared pieces of the typing, wherever a visitor
 * can type over a page's big word: the name on the home page's first screen,
 * the 404 on the page for a wrong address, and the empty word on the screen
 * for jumping to a page. Every word it can say lives in src/content.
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

/**
 * True while a key belongs to somebody else. The screen for jumping to a page
 * is a modal dialog: a page under one must not hear a key at all, and the
 * typing on such a screen hears only the keys pressed inside it.
 *
 * @param above True for typing that lives on a screen laid over the page.
 */
export function taken(event: Event, above = false): boolean {
  const over = document.querySelector("dialog[open]");
  if (!above) return !!over;
  return !over || !over.contains(event.target as Node);
}

/**
 * What the one line under the big word says about the word that is up there
 * now. What it says before anybody has typed is the page's own, so that one
 * is not here; everything else is the same wherever a visitor can type.
 */
export function reply(
  replies: Replies,
  hit: Match | null,
  lost: boolean,
): string {
  if (!hit) return lost ? replies.unknown : replies.typing;
  if (hit.row.kind === "help") return replies.list;
  if (hit.row.kind === "resume") return replies.resume;
  return hit.how === "typo"
    ? replies.guess(hit.row.name)
    : replies.found(hit.row.name);
}

/**
 * The longest line that one line can hold. Every line it can say is laid in
 * the same place, over this one, which is there but unseen: so the line keeps
 * its room whatever it says, and whatever is under it never moves. A guess
 * takes more room than what it guessed.
 *
 * @param rows  Every page the line can name.
 * @param also  The page's own lines, which it says before anybody has typed.
 */
export function longestReply(
  replies: Replies,
  rows: readonly TypedWord[],
  also: readonly string[] = [],
): string {
  return [
    replies.typing,
    replies.resume,
    replies.list,
    replies.unknown,
    ...rows.map((row) => replies.guess(row.name)),
    ...also,
  ].reduce((a, b) => (b.length > a.length ? b : a));
}
