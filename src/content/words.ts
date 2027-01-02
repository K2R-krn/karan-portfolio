import type { Link, Replies, TypedWord } from "./types";

/**
 * Every word a visitor can type over the name, and the page it opens.
 *
 * The order of this list is part of the content: it decides ties, so the
 * widest word comes first and the list of words comes last. Inside a row,
 * the first word is the plain one. Moving the résumé words to their own
 * page later is one edit here.
 */
export const typedWords: readonly TypedWord[] = [
  {
    name: "Projects",
    href: "/projects",
    kind: "page",
    words: ["projects", "project", "work samples", "built"],
  },
  {
    name: "Benchwarden",
    href: "/projects/benchwarden",
    kind: "page",
    words: ["benchwarden", "benchmark"],
  },
  {
    name: "EdgeRT",
    href: "/projects/edgert",
    kind: "page",
    words: ["edgert", "inference"],
  },
  {
    name: "Kestrel",
    href: "/projects/kestrel",
    kind: "page",
    words: ["kestrel", "kernel", "os"],
  },
  {
    name: "KrushiSeva",
    href: "/projects/krushiseva",
    kind: "page",
    words: ["krushiseva", "erp"],
  },
  {
    name: "Work",
    href: "/work",
    kind: "page",
    words: ["work", "experience", "past", "jobs", "career"],
  },
  {
    name: "Research",
    href: "/research",
    kind: "page",
    words: ["research", "paper", "publication", "bertboost"],
  },
  {
    name: "About me",
    href: "/about",
    kind: "page",
    words: ["about", "who", "karan", "me"],
  },
  {
    name: "Contact",
    href: "/contact",
    kind: "page",
    words: ["contact", "email", "hire", "linkedin", "github"],
  },
  {
    /* There is no résumé page yet, so these ask me for it on the contact page. */
    name: "R\u00e9sum\u00e9",
    href: "/contact",
    kind: "resume",
    words: ["resume", "r\u00e9sum\u00e9", "cv", "download"],
  },
  {
    name: "The list of words",
    href: null,
    kind: "help",
    words: ["help", "?", "menu", "commands"],
  },
];

/** Everything the line under the name can say. */
export const replies: Replies = {
  /* Two parts, and only the home page says them: the orange invite, then the
     grey line that says what to type. */
  rest: {
    invite: "Keep scrolling, or start typing.",
    how: "Type projects, work, about or help, then press Enter.",
  },
  typing: "Keep typing, or type help.",
  found: (name) => `${name}. Press Enter to open.`,
  guess: (name) => `Did you mean ${name}? Press Enter to open.`,
  resume: "My r\u00e9sum\u00e9 isn\u2019t here yet. Press Enter to ask me for it.",
  list: "Press Enter for the list.",
  unknown: "I don\u2019t know that one yet. Type projects, work, about or help.",
};

/**
 * The words the list itself shows, each one a link to the page it opens.
 * The résumé words are left out, because there is no page for them yet.
 */
export const wordList: readonly Link[] = typedWords.flatMap((row) =>
  row.kind === "page" && row.href
    ? [{ label: row.words[0], href: row.href }]
    : [],
);

/** What a screen reader hears in place of the list's short words. */
export const wordListName = "Pages you can type";
