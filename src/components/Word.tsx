"use client";

import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  type RefObject,
} from "react";
import styles from "./Word.module.css";

/**
 * Starts the cursor's blink over, so it stays lit for a moment after a key.
 * Only the name of the animation is touched, so the rest of it stays as the
 * stylesheet left it.
 */
export function relight(el: HTMLElement | null) {
  if (!el) return;
  el.style.animationName = "none";
  void el.offsetWidth;
  el.style.animationName = "";
}

/**
 * The word is measured and fitted before it is painted, so a long word is
 * never drawn over the side of the screen. There is nothing to measure on the
 * server, where the word is the page's own and fits.
 */
const usePaint = typeof window === "undefined" ? useEffect : useLayoutEffect;

/**
 * The big word a visitor types over, wherever one stands: the page shows it,
 * and useTyping owns the keys behind it. It is hidden from a screen reader,
 * which hears the page's heading and the line under the word instead, never a
 * letter at a time.
 *
 * @param caret The cursor after the word, which the page keeps lit with
 *              relight after every key that lands.
 */
export default function Word({
  shown,
  caret,
  className,
}: {
  shown: string;
  caret: RefObject<HTMLSpanElement | null>;
  className?: string;
}) {
  const box = useRef<HTMLParagraphElement>(null);
  const big = useRef<HTMLSpanElement>(null);

  /** A word no smaller than it has to be, and never wider than the page. */
  const fit = useCallback(() => {
    const p = box.current;
    const el = big.current;
    if (!p || !el) return;
    el.style.fontSize = "";
    const room = p.clientWidth - 1;
    /* No room at all means the word is not shown: nothing to measure. */
    if (room <= 0) return;
    const wide = el.offsetWidth;
    if (wide > room) {
      const size = parseFloat(getComputedStyle(el).fontSize);
      el.style.fontSize = `${(size * room) / wide}px`;
    }
  }, []);

  usePaint(fit, [fit, shown, className]);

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

  return (
    <p
      className={className ? `${styles.box} ${className}` : styles.box}
      aria-hidden="true"
      ref={box}
    >
      <span className={styles.big} ref={big}>
        {shown}
        <span className={styles.caret} ref={caret} />
      </span>
    </p>
  );
}
