"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { jumpScreen, lostWords, typedWords } from "@/content";
import type { TypedWord } from "@/content";
import { longestReply, reply } from "@/lib/typing";
import { useGrow } from "./Grow";
import useTyping from "./useTyping";
import Word, { relight } from "./Word";
import styles from "./Jump.module.css";

const { close: shut, groups, how, key, name, replies, title } = jumpScreen;

/** The longest line the one line under the big word can hold. */
const longest = longestReply(replies, [...lostWords, ...typedWords], [
  how.keys,
  how.touch,
]);

/** Opening and closing the screen, for anything on the page that offers it. */
type Ways = {
  readonly open: () => void;
  readonly close: () => void;
};

const Here = createContext<Ways>({ open: () => {}, close: () => {} });

export function useJump(): Ways {
  return useContext(Here);
}

/** True while the keys belong to something the visitor is writing in. */
function writing(): boolean {
  const el = document.activeElement;
  if (!(el instanceof HTMLElement)) return false;
  if (el.isContentEditable) return true;
  const tag = el.tagName;
  return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

/**
 * The screen for jumping to any page, and the keys that open it: "/", Cmd+K
 * and Ctrl+K, on every page. It wraps the whole site, so every page has it
 * and the one dialog is never built twice.
 *
 * The dialog stays in the page and only its inside is built while it is open,
 * so the browser can give the focus back to whatever had it. While it is
 * open the page behind cannot scroll, so closing leaves the page exactly
 * where it was.
 */
export default function Jump({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const box = useRef<HTMLDialogElement>(null);

  const ways = useMemo<Ways>(
    () => ({ open: () => setOpen(true), close: () => setOpen(false) }),
    [],
  );

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    if (open && !el.open) {
      el.showModal();
      /* The browser would put the focus on Close, the first thing in here,
         where Enter and Space would shut the screen before a word is typed.
         The screen itself takes it instead: the keys go to the word, and Tab
         still reaches Close and then every page. */
      el.focus();
    }
    if (!open && el.open) el.close();
  }, [open]);

  /* The page behind must not scroll or shift sideways. Hiding the page's own
     scrollbar would pull it sideways, so its width is given back as padding.
     Nothing of this is seen: the screen covers the page while it is up.

     The page is put back where it was, but only if it is still the same page:
     a visitor who went somewhere lands at the top of what they opened. */
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    const was = [root.style.overflow, root.style.paddingRight] as const;
    const gap = innerWidth - root.clientWidth;
    const here = location.href;
    const y = scrollY;
    root.style.overflow = "hidden";
    if (gap > 0) root.style.paddingRight = `${gap}px`;
    return () => {
      root.style.overflow = was[0];
      root.style.paddingRight = was[1];
      if (scrollY !== y && location.href === here) scrollTo(scrollX, y);
    };
  }, [open]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.isComposing || event.keyCode === 229) return;

      /* Cmd+K and Ctrl+K open it and close it again, over the browser's own
         job for that key. */
      if ((event.metaKey || event.ctrlKey) && !event.altKey) {
        if (event.key !== "k" && event.key !== "K") return;
        event.preventDefault();
        if (!event.repeat) setOpen((was) => !was);
        return;
      }

      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (event.key !== key) return;
      /* A text field keeps its own keys. The site has none, but a browser's
         own boxes and anything added later do. */
      if (writing()) return;
      event.preventDefault();
      setOpen(true);
    };

    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, []);

  return (
    <Here.Provider value={ways}>
      {children}
      <dialog
        className={styles.screen}
        aria-label={title}
        tabIndex={-1}
        ref={box}
        onClose={ways.close}
      >
        {open && <Screen close={ways.close} />}
      </dialog>
    </Here.Provider>
  );
}

/** The way into the screen: a button that reads as the links beside it. */
export function JumpButton() {
  const { open } = useJump();
  return (
    <button type="button" className={styles.go} onClick={open}>
      {name}
      <span className={`dim ${styles.key}`} aria-hidden="true">
        {key}
      </span>
    </button>
  );
}

/**
 * What the screen shows: the big word, which starts empty, the one line that
 * says what to do, and every page of the site in two labelled groups. The
 * page the visitor is on is marked, and the page their word means stays
 * bright while the rest go dim.
 *
 * Everything the keys do is in useTyping. This holds only what is shown, and
 * where Enter goes.
 */
function Screen({ close }: { close: () => void }) {
  const here = usePathname();
  const grow = useGrow();
  const caret = useRef<HTMLSpanElement>(null);
  const beat = useCallback(() => relight(caret.current), []);

  /* Enter opens the page the word means, which grows out of the cursor on
     this screen as it does on the home page: the colour lies over this
     screen, and this screen closes under it once the new page is there, so
     the old one never flashes. The page the visitor is already on just
     closes the screen. */
  const go = useCallback(
    (row: TypedWord) => {
      if (!row.href) return;
      if (row.href === here) {
        close();
        return;
      }
      grow(row.href, caret.current);
    },
    [here, grow, close],
  );

  const { shown, used, hit, lost } = useTyping("", {
    extra: lostWords,
    beat,
    go,
    escape: "page",
    above: true,
  });

  const from = useRef(here);
  useEffect(() => {
    if (here !== from.current) close();
  }, [here, close]);

  /* An empty word is nothing to read: the line says what to do, as it does
     before anybody has typed at all. */
  const typing = used && shown !== "";

  const line: ReactNode = typing ? (
    reply(replies, hit, lost)
  ) : (
    <>
      <span className={styles.keys}>{how.keys}</span>
      <span className={styles.touch}>{how.touch}</span>
    </>
  );

  /* The page the word means stays bright, and the rest go dim. The résumé
     words mean the contact page, so they light that. */
  const mark = typing ? hit?.row.href : null;

  return (
    <div className={styles.sheet}>
      <p className={styles.head}>
        <button type="button" className={styles.shut} onClick={close}>
          {shut}
        </button>
      </p>

      <div className={styles.main}>
        <Word
          shown={shown}
          caret={caret}
          className={typing ? undefined : styles.bare}
        />

        <div className={styles.low}>
          <p className={styles.how} aria-live="polite">
            <span className={styles.room} aria-hidden="true">
              {longest}
            </span>
            <span className={styles.line}>{line}</span>
          </p>

          {groups.map((group) => (
            <div key={group.id} className={styles.set}>
              <p className={`dim ${styles.label}`} id={`jump-${group.id}`}>
                {group.label}:
              </p>
              <ul className={styles.ways} aria-labelledby={`jump-${group.id}`}>
                {group.ways.map((way) => (
                  <li key={way.href}>
                    <Link
                      href={way.href}
                      aria-current={way.href === here ? "page" : undefined}
                      className={mark && mark !== way.href ? "dim" : undefined}
                      onClick={() => {
                        if (way.href === here) close();
                      }}
                    >
                      {way.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
