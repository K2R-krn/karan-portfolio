"use client";

import Link from "next/link";
import { useCallback, useRef, type ReactNode } from "react";
import {
  lostList,
  lostPage,
  lostWords,
  typedWords,
  wordListName,
} from "@/content";
import type { TypedWord } from "@/content";
import { useGrow } from "@/components/Grow";
import useTyping from "@/components/useTyping";
import Word, { relight } from "@/components/Word";
import { longestReply, reply } from "@/lib/typing";
import styles from "./not-found.module.css";

const { code, how, replies } = lostPage;

/** The longest line the one line under the big word can hold. */
const longest = longestReply(replies, [...lostWords, ...typedWords], [
  how.before + how.word + how.after,
  how.touch,
]);

/**
 * The typing on the page for a wrong address: the big 404, the one line
 * that says what it is for, and the list of pages. The heading and the line
 * under it are handed in, because they belong to the page, not to the keys.
 *
 * Everything the keys do is in useTyping. This holds only what is shown.
 */
export default function Lost({ children }: { children: ReactNode }) {
  const caret = useRef<HTMLSpanElement>(null);
  const beat = useCallback(() => relight(caret.current), []);

  /* Enter opens the page the word means, which grows out of the cursor as it
     does on the home page. */
  const grow = useGrow();
  const go = useCallback(
    (row: TypedWord) => {
      if (row.href) grow(row.href, caret.current);
    },
    [grow],
  );

  const { shown, used, hit, lost } = useTyping(code, {
    extra: lostWords,
    beat,
    go,
  });

  /* An empty word, or the 404 itself, is nothing to read: the line says how
     to type again, as it does before anybody has typed at all. */
  const typing = used && shown !== "" && shown !== code;

  const line: ReactNode = typing ? (
    reply(replies, hit, lost)
  ) : (
    <>
      <span className={styles.keys}>
        {how.before}
        <span className={styles.try}>{how.word}</span>
        {how.after}
      </span>
      <span className={styles.touch}>{how.touch}</span>
    </>
  );

  /* The page the word means stays bright, and the rest of the list goes
     dim. The résumé words mean the contact page, so they light that. */
  const mark = typing ? hit?.row.href : null;

  return (
    <>
      <div className={styles.top}>
        {/* The big word, which a visitor can type over. The heading under it
            says where they are in words, so a screen reader hears that and
            the replies, never a letter at a time. */}
        <Word shown={shown} caret={caret} className={styles.code} />
        {children}
      </div>

      <div className={styles.low}>
        <p className={styles.how} aria-live="polite">
          <span className={styles.room} aria-hidden="true">
            {longest}
          </span>
          <span className={styles.line}>{line}</span>
        </p>

        <ul className={styles.ways} aria-label={wordListName}>
          {lostList.map((way) => (
            <li key={way.href}>
              <Link
                className={mark && mark !== way.href ? "dim" : undefined}
                href={way.href}
              >
                {way.label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </>
  );
}
