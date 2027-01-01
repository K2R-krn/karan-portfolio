import { typedWords } from "@/content";
import type { TypedWord } from "@/content";

/**
 * Reads a visitor's word and says which page it means. Nothing here touches
 * the page, so it can be read, tested and changed on its own.
 */

/** How a word was found. The line under the name reads this. */
export type How = "exact" | "start" | "typo";

export type Match = {
  readonly row: TypedWord;
  readonly how: How;
};

/** The start of a word counts from this many letters. */
const SHORT = 2;

/** A typo is only looked for in words of at least this many letters. */
const LONG = 4;

/** Capitals, accents and spaces at the ends make no difference. */
export function plain(word: string): string {
  return word
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .trim();
}

/** How many mistakes are forgiven in a word of this many letters. */
function allowed(length: number): number {
  if (length < LONG) return 0;
  return length < 7 ? 1 : 2;
}

/**
 * The number of single-letter mistakes between two words, counting two
 * swapped letters as one. Stops counting once it is past `cap`, because
 * anything further is no help.
 */
export function mistakes(a: string, b: string, cap: number): number {
  if (a === b) return 0;
  if (Math.abs(a.length - b.length) > cap) return cap + 1;
  /* Three rows of the table: two letters back, one letter back, and this one. */
  let twoBack: number[] = [];
  let oneBack: number[] = [];
  let row: number[] = [];
  for (let j = 0; j <= b.length; j++) oneBack[j] = j;
  for (let i = 1; i <= a.length; i++) {
    row = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      let cost = Math.min(
        row[j - 1] + 1,
        oneBack[j] + 1,
        oneBack[j - 1] + same,
      );
      if (
        i > 1 &&
        j > 1 &&
        a[i - 1] === b[j - 2] &&
        a[i - 2] === b[j - 1]
      ) {
        cost = Math.min(cost, twoBack[j - 2] + 1);
      }
      row[j] = cost;
      if (cost < best) best = cost;
    }
    if (best > cap) return cap + 1;
    twoBack = oneBack;
    oneBack = row;
  }
  return oneBack[b.length];
}

/**
 * The page a visitor's word means, or null. Tried in order: the exact word,
 * then the start of one from two letters, then a small typo. The order of
 * the list decides every tie.
 *
 * A page may hand in rows of its own, which go before the list: the 404 page
 * knows the word home, which the home page itself has no use for.
 */
export function look(
  typed: string,
  extra: readonly TypedWord[] = [],
): Match | null {
  const word = plain(typed);
  if (!word) return null;
  const rows = extra.length ? [...extra, ...typedWords] : typedWords;

  for (const row of rows) {
    for (const own of row.words) {
      if (plain(own) === word) return { row, how: "exact" };
    }
  }

  if (word.length >= SHORT) {
    /* "wo" means work, not the start of "work samples". A listed word of
       two words is only reached by typing a space of your own. */
    const spaced = word.includes(" ");
    for (const row of rows) {
      for (const own of row.words) {
        const theirs = plain(own);
        if (!spaced && theirs.includes(" ")) continue;
        if (theirs.startsWith(word)) return { row, how: "start" };
      }
    }
  }

  const cap = allowed(word.length);
  if (cap) {
    let best: Match | null = null;
    let fewest = cap + 1;
    for (const row of rows) {
      for (const own of row.words) {
        const theirs = plain(own);
        if (theirs.length < LONG) continue;
        const n = mistakes(word, theirs, fewest - 1);
        if (n < fewest) {
          fewest = n;
          best = { row, how: "typo" };
          /* Nothing can beat this, and the order already settled the tie. */
          if (fewest === 1) break;
        }
      }
      if (fewest === 1) break;
    }
    if (best) return best;
  }

  return null;
}
