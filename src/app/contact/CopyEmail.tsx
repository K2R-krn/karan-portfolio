"use client";

import { useEffect, useRef, useState } from "react";
import { mailId } from "@/components/Mail";
import { contact, contactPage } from "@/content";
import styles from "./page.module.css";

/**
 * Copies the address. The button's own word says so for two seconds, and a
 * screen reader hears it once from the quiet line below. Where the browser
 * will not copy for us, it selects the big email instead, so the address can
 * still be taken by hand, and it says nothing about copying.
 */
export default function CopyEmail() {
  const [done, setDone] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  /** Where copying is blocked: the address, selected, ready to be copied. */
  function offer() {
    const mail = document.getElementById(mailId);
    const choice = getSelection();
    if (!mail || !choice) return;
    const range = document.createRange();
    range.selectNodeContents(mail);
    choice.removeAllRanges();
    choice.addRange(range);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(contact.email);
    } catch {
      offer();
      return;
    }
    setDone(true);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setDone(false), 2000);
  }

  return (
    <>
      {/* Both of its words are in there at once, and the one it shows
          changes after a click, so the short name is what is recorded. */}
      <button
        type="button"
        className={styles.copy}
        data-track={contactPage.copy.idle}
        onClick={copy}
      >
        {/* Both words share one cell, so the button is always as wide as
            the wider of them and the links beside it never move. */}
        <span className={styles.slot}>
          <span className={styles.ghost} aria-hidden="true">
            {contactPage.copy.idle}
          </span>
          <span className={styles.ghost} aria-hidden="true">
            {contactPage.copy.done}
          </span>
          <span>{done ? contactPage.copy.done : contactPage.copy.idle}</span>
        </span>
      </button>
      <p className={styles.said} aria-live="polite">
        {done ? contactPage.copy.done : ""}
      </p>
    </>
  );
}
