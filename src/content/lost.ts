import type { Link, LostPage, TypedWord } from "./types";
import { replies, wordList } from "./words";

/**
 * The page for a wrong address, shown for any address the site has no page
 * for. Its replies are the ones the home page uses, with the three that point
 * at the list written again: here the list is always on the page, so there
 * is nothing to press Enter for. The screen for jumping to a page shows the
 * same list, and says the same lines.
 */
export const lostPage: LostPage = {
  name: "Page not found",
  code: "404",
  heading: "There\u2019s no page here.",
  lead: "The link may be old, or have a typo.",
  how: {
    before: "Type where you want to go. Try ",
    word: "work",
    after: ", then press Enter.",
    touch: "Tap where you want to go.",
  },
  replies: {
    ...replies,
    typing: "Keep typing, or pick a page below.",
    list: "Every page is in the list below.",
    unknown: "I don\u2019t know that one yet. Every page is in the list below.",
  },
  description: "No page at this address.",
};

/**
 * The words this page knows and the home page has no use for. Typing over
 * the name on the home page is already on the home page, so "home" only
 * means anything from somewhere else.
 */
export const lostWords: readonly TypedWord[] = [
  { name: "Home", href: "/", kind: "page", words: ["home"] },
];

/** Every page a visitor can type here: this page's own word, then the rest. */
export const lostList: readonly Link[] = [
  ...lostWords.flatMap((row) =>
    row.href ? [{ label: row.words[0], href: row.href }] : [],
  ),
  ...wordList,
];
