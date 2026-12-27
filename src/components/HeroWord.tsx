"use client";

import { useEffect, useRef } from "react";
import styles from "./Hero.module.css";

/**
 * "Karan" and the cursor. The word is sized to fill the screen's width,
 * capped at 55% of its height, exactly as sizeWord does in the draft.
 */
export default function HeroWord({ word }: { word: string }) {
  const wordRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = wordRef.current;
    const screen = el?.parentElement;
    if (!el || !screen) return;

    let live = true;
    const fit = () => {
      if (!live) return;
      const pad = parseFloat(getComputedStyle(screen).paddingLeft);
      el.style.width = "max-content";
      el.style.fontSize = "100px";
      el.style.fontSize =
        Math.min(
          (100 * (screen.clientWidth - pad * 2)) / el.offsetWidth,
          screen.clientHeight * 0.55,
        ) + "px";
    };

    fit();
    addEventListener("resize", fit);
    document.fonts?.ready.then(fit);

    return () => {
      live = false;
      removeEventListener("resize", fit);
    };
  }, [word]);

  return (
    <div className={styles.word} role="img" aria-label={word} ref={wordRef}>
      <span>{word}</span>
      <span className={styles.caret} />
    </div>
  );
}
