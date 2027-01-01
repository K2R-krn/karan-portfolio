"use client";

import Link from "next/link";
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from "react";
import {
  lostList,
  lostPage,
  lostWords,
  typedWords,
  wordListName,
} from "@/content";
import useTyping from "@/components/useTyping";
import styles from "./not-found.module.css";

const { code, how, replies } = lostPage;

/**
 * The longest line the one line under the big word can hold. Every line it
 * can say is laid in the same place, over this one, which is there but
 * unseen: so the line keeps its room whatever it says, and the list of
 * pages under it never moves. A guess takes more room than what it guessed.
 */
const longest = [
  how.before + how.word + how.after,
  replies.typing,
  replies.resume,
  replies.list,
  replies.unknown,
  ...[...lostWords, ...typedWords].map((row) => replies.guess(row.name)),
].reduce((a, b) => (b.length > a.length ? b : a));

/**
 * The word is measured and fitted before it is painted, so a long word is
 * never drawn over the side of the screen. There is nothing to measure on
 * the server, where the word is the page's own and fits.
 */
const usePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * The typing on the page for a wrong address: the big 404, the one line
 * that says what it is for, and the list of pages. The heading and the line
 * under it are handed in, because they belong to the page, not to the keys.
 *
 * Everything the keys do is in useTyping. This holds only what is shown.
 */
export default function Lost({ children }: { children: ReactNode }) {
  const box = useRef<HTMLParagraphElement>(null);
  const big = useRef<HTMLSpanElement>(null);
  const caret = useRef<HTMLSpanElement>(null);

  /* The cursor stays lit for a moment after each key: its blink starts over,
     and the first dark step of it waits. Only the name of the animation is
     touched, so the rest of it stays as the stylesheet left it. */
  const beat = useCallback(() => {
    const el = caret.current;
    if (!el) return;
    el.style.animationName = "none";
    void el.offsetWidth;
    el.style.animationName = "";
  }, []);

  const { shown, used, hit, lost } = useTyping(code, lostWords, beat);

  /** A word no smaller than it has to be, and never wider than the page. */
  const fit = useCallback(() => {
    const p = box.current;
    const el = big.current;
    if (!p || !el) return;
    el.style.fontSize = "";
    const room = p.clientWidth - 1;
    const wide = el.offsetWidth;
    if (wide > room) {
      const size = parseFloat(getComputedStyle(el).fontSize);
      el.style.fontSize = `${(size * room) / wide}px`;
    }
  }, []);

  usePaint(fit, [fit, shown]);

  useEffect(() => {
    let live = true;
    addEventListener("resize", fit);
    document.fonts?.ready.then(() => {
      if (live) fit();
    });
    return () => {
      live = false;
      removeEventListener("resize", fit);
    };
  }, [fit]);

  /* An empty word, or the 404 itself, is nothing to read: the line says how
     to type again, as it does before anybody has typed at all. */
  const typing = used && shown !== "" && shown !== code;

  let line: ReactNode = (
    <>
      <span className={styles.keys}>
        {how.before}
        <span className={styles.try}>{how.word}</span>
        {how.after}
      </span>
      <span className={styles.touch}>{how.touch}</span>
    </>
  );

  if (typing) {
    if (!hit) line = lost ? replies.unknown : replies.typing;
    else if (hit.row.kind === "help") line = replies.list;
    else if (hit.row.kind === "resume") line = replies.resume;
    else
      line =
        hit.how === "typo"
          ? replies.guess(hit.row.name)
          : replies.found(hit.row.name);
  }

  /* The page the word means stays bright, and the rest of the list goes
     dim. The résumé words mean the contact page, so they light that. */
  const mark = typing ? hit?.row.href : null;

  return (
    <>
      <div className={styles.top}>
        {/* The big word, which a visitor can type over. The heading under it
            says where they are in words, so a screen reader hears that and
            the replies, never a letter at a time. */}
        <p className={styles.code} aria-hidden="true" ref={box}>
          <span className={styles.big} ref={big}>
            {shown}
            <span className={styles.caret} ref={caret} />
          </span>
        </p>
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
